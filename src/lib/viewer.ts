import { getIdentity, requireIdentity, requireTeamRole } from "../../cursor/identity.js";

export type Viewer = {
  sub: string;
  email: string;
  name: string;
  kind: "person" | "key";
  teamRole?: string;
  appVisibility?: string;
  simulated?: boolean;
};

type IdentityResult = Awaited<ReturnType<typeof getIdentity>>;

function toViewer(identity: Extract<IdentityResult, { verified: true }>): Viewer {
  return {
    sub: identity.sub,
    email: identity.email ?? "",
    name: (identity.name || identity.email || "Colecionador").trim(),
    kind: identity.kind === "key" ? "key" : "person",
    teamRole: "teamRole" in identity ? identity.teamRole : undefined,
    appVisibility: identity.appVisibility,
    simulated: identity.simulated === true,
  };
}

type IdentityInput = Request | Headers;

export async function optionalViewer(request: IdentityInput): Promise<Viewer | null> {
  const identity = await getIdentity(request);
  if (!identity.verified) return null;
  return toViewer(identity);
}

export async function requirePerson(request: IdentityInput): Promise<Viewer | Response> {
  const identity = await requireIdentity(request);
  if (identity instanceof Response) return identity;
  const viewer = toViewer(identity);
  if (viewer.kind === "key") {
    return Response.json(
      { error: "Esta ação precisa de uma pessoa autenticada." },
      { status: 403, headers: { "cache-control": "private, no-store" } },
    );
  }
  return viewer;
}

export function canModerate(viewer: Viewer): boolean {
  return viewer.kind === "person" && viewer.appVisibility === "team" && viewer.teamRole === "admin";
}

export async function requireModerator(request: IdentityInput): Promise<Viewer | Response> {
  const identity = await requireIdentity(request);
  if (identity instanceof Response) return identity;
  if (!("kind" in identity) || identity.kind === "key") {
    return Response.json(
      { error: "Esta ação precisa de um administrador da equipe." },
      { status: 403, headers: { "cache-control": "private, no-store" } },
    );
  }
  const admin = requireTeamRole(identity, ["admin"]);
  if (admin instanceof Response) return admin;
  return toViewer(identity);
}
