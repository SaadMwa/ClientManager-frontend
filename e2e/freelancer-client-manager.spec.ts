import { expect, test } from "@playwright/test";

const apiURL = process.env.E2E_API_URL;
const allowUnsafeTarget = process.env.E2E_ALLOW_PRODUCTION === "true";

test.skip(!process.env.E2E_BASE_URL || !apiURL, "Set E2E_BASE_URL and E2E_API_URL to run browser E2E tests.");
test.skip(Boolean(process.env.E2E_BASE_URL?.includes("vercel.app")) && !allowUnsafeTarget, "Refusing to run against production without E2E_ALLOW_PRODUCTION=true.");

const unique = () => `${Date.now()}-${Math.random().toString(16).slice(2)}`;

const registerAndLogin = async (page: import("@playwright/test").Page, email: string, password: string) => {
  await page.goto("/register");
  await page.getByPlaceholder("Full name").fill("E2E Freelancer");
  await page.getByPlaceholder("Email address").fill(email);
  await page.getByPlaceholder("Password").fill(password);
  await page.getByLabel(/terms/i).check();
  await page.getByRole("button", { name: /create account/i }).click();
  await page.waitForURL(/\/login/, { timeout: 10_000 });

  await page.getByPlaceholder("Email Address").fill(email);
  await page.getByPlaceholder("Password").fill(password);
  const loginResponse = page.waitForResponse((response) =>
    response.url().endsWith("/auth/login") && response.request().method() === "POST"
  );
  await page.getByRole("button", { name: /sign in/i }).click();
  const response = await loginResponse;
  expect(await response.json()).not.toHaveProperty("token");
  const tokenCookie = (await page.context().cookies()).find((cookie) => cookie.name === "token");
  expect(tokenCookie?.httpOnly).toBe(true);
  await page.waitForURL(/\/dashboard/);
};

const apiRequest = async (
  page: import("@playwright/test").Page,
  method: "get" | "post" | "put" | "delete",
  path: string,
  data?: Record<string, unknown>
) => {
  const origin = new URL(process.env.E2E_BASE_URL!).origin;
  return page.request[method](`${apiURL}${path}`, {
    headers: { Origin: origin, "X-CSRF-Protection": "1" },
    data,
  });
};

test("complete freelancer client/project journey", async ({ page }) => {
  const id = unique();
  const password = "E2e-password-123";
  const firstEmail = `e2e-first-${id}@example.test`;
  const secondEmail = `e2e-second-${id}@example.test`;
  const clientName = `E2E Client ${id}`;
  const projectName = `E2E Project ${id}`;
  let projectId = "";
  let clientId = "";

  await registerAndLogin(page, firstEmail, password);
  await page.reload();
  await expect(page).toHaveURL(/\/dashboard/);
  await page.goto("/clients");
  await page.getByPlaceholder("Client name").fill(clientName);
  await page.getByPlaceholder("Client email").fill(`client-${id}@example.test`);
  await page.getByRole("button", { name: /add client/i }).click();
  await expect(page.getByText(clientName)).toBeVisible();

  await page.goto("/projects");
  await page.getByRole("button", { name: /new project/i }).click();
  await page.getByLabel(/client/i).selectOption({ label: clientName });
  await page.getByLabel(/project name/i).fill(projectName);
  await page.getByLabel(/estimated hours/i).fill("10");
  await page.getByLabel(/agreed price/i).fill("500");
  await page.getByLabel(/deadline/i).fill("2027-03-10");
  await page.getByRole("button", { name: /save project/i }).click();

  await expect(page.getByText(projectName)).toBeVisible();
  await expect(page.getByText(`Client: ${clientName}`)).toBeVisible();

  await page.getByLabel("Edit project").click();
  await expect(page.getByLabel(/client/i)).toHaveValue(/^[a-f\d]{24}$/i);
  await expect(page.getByLabel(/deadline/i)).toHaveValue("2027-03-10");
  await page.getByLabel(/deadline/i).fill("2027-04-15");
  await page.getByRole("button", { name: /save project/i }).click();
  await expect(page.getByText("Apr 15, 2027")).toBeVisible();

  await page.getByRole("button", { name: /mark complete/i }).click();
  await page.goto("/dashboard");
  await expect(page.getByText("$500").first()).toBeVisible();
  await expect(page.getByText("$0k")).toHaveCount(0);

  await page.goto("/projects");
  await page.getByRole("button", { name: /reopen/i }).click();
  await page.goto("/dashboard");
  await expect(page.getByText("$500")).toHaveCount(0);

  await page.locator("button[aria-label='Change theme']").first().click();
  await page.reload();
  await expect(page.locator("html")).toHaveClass(/dark/);

  const projectsResponse = await apiRequest(page, "get", "/projects");
  const projects = (await projectsResponse.json()) as Array<{ _id: string; clientId: { _id: string } }>;
  const createdProject = projects.find((project) => project.clientId?._id);
  expect(createdProject).toBeTruthy();
  projectId = createdProject!._id;
  clientId = createdProject!.clientId._id;

  await registerAndLogin(page, secondEmail, password);
  const crossUserAssign = await apiRequest(page, "post", "/projects", {
    name: `Cross user ${id}`,
    clientId,
    estimatedHours: 1,
    agreedPrice: 1,
  });
  expect(crossUserAssign.status()).toBe(400);

  await page.getByRole("button", { name: /logout/i }).click();
  await expect(page).toHaveURL(/\/login/);
  await expect.poll(async () => (await page.context().cookies()).some((cookie) => cookie.name === "token")).toBe(false);
  await page.goto("/projects");
  await expect(page).toHaveURL(/\/login/);

  await registerAndLogin(page, firstEmail, password);
  await apiRequest(page, "delete", `/projects/${projectId}`);
  await apiRequest(page, "delete", `/clients/${clientId}`);
});

test("unauthenticated API and protected page access are rejected", async ({ page }) => {
  const origin = new URL(process.env.E2E_BASE_URL!).origin;
  const response = await page.request.get(`${apiURL}/auth/me`, { headers: { Origin: origin } });
  expect(response.status()).toBe(401);
  await page.goto("/projects");
  await expect(page).toHaveURL(/\/login/);
});

test("state-changing requests require the CSRF origin and header checks", async ({ page }) => {
  const missingHeaderResponse = await page.request.post(`${apiURL}/auth/logout`, {
    headers: { Origin: new URL(process.env.E2E_BASE_URL!).origin },
  });
  expect(missingHeaderResponse.status()).toBe(403);

  const response = await page.request.post(`${apiURL}/auth/logout`, {
    headers: { Origin: "https://attacker.example" },
  });
  expect(response.status()).toBe(403);
});
