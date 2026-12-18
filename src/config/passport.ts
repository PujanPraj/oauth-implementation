import passport from "passport";

import { Strategy as GoogleStrategy } from "passport-google-oauth20";
import { Strategy as GithubStrategy } from "passport-github2";

import { findOrCreateSocialUser } from "../services/social-auth.service.js";

// GOOGLE STRATEGY
passport.use(
  "google",
  new GoogleStrategy(
    {
      clientID: process.env.GOOGLE_CLIENT_ID as string,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET as string,
      callbackURL: process.env.GOOGLE_CALLBACK_URL as string,
      state: true,
    },
    async (accessToken, refreshToken, profile, done) => {
      const verified = profile.emails?.find((email) => email.verified === true);
      const email = verified ? verified.value.toLowerCase() : null;

      try {
        const user = await findOrCreateSocialUser("google", profile, email);
        done(null, user);
      } catch (error) {
        done(error as Error);
      }
    },
  ),
);

// GitHub's profile.emails has no `verified` flag, so ask the API directly
const fetchGithubVerifiedEmail = async (
  accessToken: string,
): Promise<string | null> => {
  const res = await fetch("https://api.github.com/user/emails", {
    headers: {
      Authorization: `Bearer ${accessToken}`,
      Accept: "application/vnd.github+json",
      "User-Agent": "your-app-name", // GitHub requires a User-Agent
    },
  });

  if (!res.ok) return null;

  const emails = (await res.json()) as {
    email: string;
    primary: boolean;
    verified: boolean;
  }[];

  const chosen = emails.find((e) => e.primary && e.verified);
  return chosen ? chosen.email.toLowerCase() : null;
};

// GITHUB STRAGEGY
passport.use(
  "github",
  new GithubStrategy(
    {
      clientID: process.env.GITHUB_CLIENT_ID as string,
      clientSecret: process.env.GITHUB_CLIENT_SECRET as string,
      callbackURL: process.env.GITHUB_CALLBACK_URL as string,
      scope: ["user:email"],
      state: true,
    } as any,
    async (
      accessToken: string,
      refreshToken: string,
      profile: any,
      done: (error: Error | null, user?: any) => void,
    ) => {
      try {
        const email = await fetchGithubVerifiedEmail(accessToken);

        const user = await findOrCreateSocialUser("github", profile, email);
        done(null, user);
      } catch (error) {
        done(error as Error);
      }
    },
  ),
);

export default passport;
