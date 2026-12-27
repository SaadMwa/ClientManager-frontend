// The Web3Forms access key is public by design. It can only send mail to the email
// it was created with. It comes from the environment so it is not hard-coded.
export const WEB3FORMS_KEY = import.meta.env.VITE_WEB3FORMS_KEY as string | undefined;

// With no key, the "Send feedback" button is hidden instead of showing a broken form.
export const feedbackEnabled = Boolean(WEB3FORMS_KEY);
