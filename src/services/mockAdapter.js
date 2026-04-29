const jsonParseSafely = (value) => {
  if (!value) return null;
  if (typeof value === "object") return value;
  try {
    return JSON.parse(value);
  } catch {
    return null;
  }
};

const ok = (config, data, status = 200) =>
  Promise.resolve({
    data,
    status,
    statusText: "OK",
    headers: {},
    config,
    request: {},
  });

const notImplemented = (config) =>
  Promise.reject({
    config,
    response: {
      status: 501,
      data: {
        message: `Mock API: ${config.method?.toUpperCase() || "REQUEST"} ${
          config.url || ""
        } not implemented`,
      },
    },
  });

const normalizeUrl = (url) => {
  if (!url) return "";
  const [path] = url.split("?");
  return path.startsWith("/") ? path : `/${path}`;
};

const inferRoleFromEmail = (email) => {
  const normalized = String(email || "").toLowerCase();
  if (normalized.includes("admin")) return "admin";
  if (normalized.includes("therapist")) return "therapist";
  return "student";
};

export const mockAdapter = async (config) => {
  const method = (config.method || "get").toLowerCase();
  const url = normalizeUrl(config.url);
  const body = jsonParseSafely(config.data) || {};

  if (method === "post" && url === "/auth/login") {
    const email = body.email || "user@example.com";
    return ok(config, {
      token: "mock-token",
      role: inferRoleFromEmail(email),
      name: email.split("@")[0] || "Mock User",
      email,
    });
  }

  if (method === "post" && url === "/auth/register") {
    const email = body.email || "user@example.com";
    return ok(config, {
      token: "mock-token",
      role: body.role || inferRoleFromEmail(email),
      name: body.name || email.split("@")[0] || "Mock User",
      email,
    });
  }

  if (method === "get" && url === "/resources") {
    return ok(config, []);
  }

  if (method === "get" && url === "/therapists") {
    return ok(config, []);
  }

  if (method === "get" && url === "/appointments/my") {
    return ok(config, []);
  }

  if (method === "get" && url === "/appointments") {
    return ok(config, []);
  }

  if (method === "post" && url === "/appointments") {
    return ok(config, {
      message: "Appointment booked (mock).",
      appointment: { _id: crypto.randomUUID(), ...body },
    });
  }

  if (method === "get" && url === "/therapists/me") {
    return ok(config, {
      specialization: body.specialization || "Mock specialization",
      bio: body.bio || "Mock therapist profile.",
      availability: [],
    });
  }

  if (method === "post" && url === "/therapists/me/availability") {
    return ok(config, { message: "Availability saved (mock)." });
  }

  if (method === "get" && url === "/auth/users") {
    return ok(config, []);
  }

  if (method === "post" && url === "/auth/therapist-user") {
    return ok(config, { message: "Therapist user created (mock)." });
  }

  return notImplemented(config);
};

