"use client";

import { useState, useEffect } from "react";
import { useMutation, useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import Cookies from "js-cookie";
import { v4 as uuidv4 } from "uuid";

const COOKIE_NAME = "ygopt_anonymous_id";
const COOKIE_EXPIRY = 365;

export function useAnonymousUser() {
  const [anonymousId, setAnonymousId] = useState<string | null>(null);
  const ensureUser = useMutation(api.users.ensureUser);
  const user = useQuery(
    api.users.getByAnonymousId,
    anonymousId ? { anonymousId } : "skip"
  );

  useEffect(() => {
    let id = Cookies.get(COOKIE_NAME);
    if (!id) {
      id = uuidv4();
      Cookies.set(COOKIE_NAME, id, { expires: COOKIE_EXPIRY });
    }
    setAnonymousId(id);
    ensureUser({ anonymousId: id });
  }, [ensureUser]);

  return {
    anonymousId,
    userId: user?._id ?? null,
    isLoading: anonymousId === null || user === undefined,
  };
}
