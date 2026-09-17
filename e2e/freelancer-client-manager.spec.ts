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
  await page.getByRole("button", { name: /sign in/i }).click();
  await page.waitForURL(/\/dashboard/);
};

const getToken = async (page: import("@playwright/test").Page) =>
  page.evaluate(() => window.localStorage.getItem("auth_token"));

const apiRequest = async (
  request: import("@playwright/test").APIRequestContext,
  method: "get" | "post" | "put" | "delete",
  path: string,
  token: string,
  data?: Record<string, unknown>
) => {
  const response = await request[method](`${apiURL}${path}`, {
    headers: { Authorization: `Bearer ${token}` },
    data,
  });
  return response;
};

test("complete freelancer client/project journey", async ({ page, request }) => {
  const id = unique();
  const password = "E2e-password-123";
  const firstEmail = `e2e-first-${id}@example.test`;
  const secondEmail = `e2e-second-${id}@example.test`;
  const clientName = `E2E Client ${id}`;
  const projectName = `E2E Project ${id}`;
  let firstToken = "";
  let projectId = "";
  let clientId = "";

  await registerAndLogin(page, firstEmail, password);
  firstToken = (await getToken(page)) || "";
  expect(firstToken).toBeTruthy();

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

  const projectsResponse = await apiRequest(request, "get", "/projects", firstToken);
  const projects = (await projectsResponse.json()) as Array<{ _id: string; clientId: { _id: string } }>;
  const createdProject = projects.find((project) => project.clientId?._id);
  expect(createdProject).toBeTruthy();
  projectId = createdProject!._id;
  clientId = createdProject!.clientId._id;

  await page.getByRole("button", { name: /logout/i }).click();
  await expect(page).toHaveURL(/\/login/);
  await page.goto("/projects");
  await expect(page).toHaveURL(/\/login/);

  await registerAndLogin(page, secondEmail, password);
  const secondToken = (await getToken(page)) || "";
  const crossUserAssign = await apiRequest(request, "post", "/projects", secondToken, {
    name: `Cross user ${id}`,
    clientId,
    estimatedHours: 1,
    agreedPrice: 1,
  });
  expect(crossUserAssign.status()).toBe(400);

  await apiRequest(request, "delete", `/projects/${projectId}`, firstToken);
  await apiRequest(request, "delete", `/clients/${clientId}`, firstToken);
});
