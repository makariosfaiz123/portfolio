// Read from the [Authorize] attributes on the LEX controllers.
export type Role = "Customer" | "Lawyer" | "Admin";
export type Access = "public" | "signed-in" | Role;
export type Endpoint = { method: "GET" | "POST" | "PUT" | "DELETE"; path: string; does: string; access: Access };

export const roles = ["No token", "Customer", "Lawyer", "Admin"] as const;
export type Caller = (typeof roles)[number];

export const endpoints: Endpoint[] = [
  { method: "GET", path: "/api/lawyers", does: "Browse the lawyers", access: "public" },
  { method: "POST", path: "/api/caserequests/create-Customer", does: "Send a case to a lawyer", access: "Customer" },
  { method: "GET", path: "/api/caserequests/my-requests-Lawyer", does: "Open the lawyer’s inbox", access: "Lawyer" },
  { method: "POST", path: "/api/caserequests/HandleCase-Lawyer", does: "Accept or reject a case", access: "Lawyer" },
  { method: "POST", path: "/api/reviews/Add", does: "Review a lawyer", access: "Customer" },
  { method: "PUT", path: "/api/admin/accept/{id}", does: "Approve a new lawyer", access: "Admin" },
  { method: "POST", path: "/api/authentication/login", does: "Sign in", access: "public" },
  { method: "GET", path: "/api/lawyers/Details/{id}", does: "Read one lawyer’s details", access: "public" },
  { method: "GET", path: "/api/caserequests/my-cases-Customer", does: "Follow my own cases", access: "Customer" },
  { method: "GET", path: "/api/documents/my", does: "See my uploaded papers", access: "Lawyer" },
  { method: "GET", path: "/api/users/profile", does: "Read my profile", access: "signed-in" },
  { method: "GET", path: "/api/notifications/my-notification", does: "Read my notifications", access: "signed-in" },
  { method: "PUT", path: "/api/admin/reject/{id}", does: "Turn a lawyer down, with a reason", access: "Admin" },
  { method: "GET", path: "/api/admin/dashboard", does: "Open the dashboard", access: "Admin" },
];

/** The status the API answers with before any of its own logic runs. */
export function answer(access: Access, caller: Caller): 200 | 401 | 403 {
  if (access === "public") return 200;
  if (caller === "No token") return 401;
  return access === "signed-in" || access === caller ? 200 : 403;
}

export const steps = [
  "The lawyer signs up and confirms the email address with a code that lasts five minutes.",
  "A passport, a law license and a syndicate card are uploaded.",
  "An admin reads the papers, then accepts the lawyer or turns them down with a reason.",
  "An accepted lawyer can sign in and answer requests. A rejected one sees the reason and can send new papers.",
] as const;

export const layers = [
  { name: "Presentation", text: "The controllers. They check who is calling and pass the work on." },
  { name: "Service", text: "The rules: sign-in, cases, papers, reviews, notifications and admin decisions." },
  { name: "Domain", text: "The entities and the contracts the other layers agree on." },
  { name: "Persistence", text: "Entity Framework Core, the repositories and the migrations." },
] as const;

/** The tables of the LEX database, from its DbContext. */
export const tables = ["Users", "Customers", "Lawyers", "CaseRequests", "Documents", "Reviews", "Notifications"] as const;
