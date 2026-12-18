import { db } from "../config/db.config";

interface SocialProfile {
  id: string;
  displayName?: string;
  username?: string;
  emails?: { value: string; verified?: boolean }[];
}

export const findOrCreateSocialUser = async (
  provider: "google" | "github",
  profile: SocialProfile,
  verfiedEmail?: string | null,
) => {
  const providerAccountId = String(profile.id);

  // check whether this social account already exists
  const existingAccount = await db.orm.public.SocialAccount.where({
    provider,
    providerAccountId,
  })
    .include("user")
    .first();

  if (existingAccount) {
    return existingAccount.user;
  }

  try {
    return await db.transaction(async (tx) => {
      let user = verfiedEmail
        ? await tx.orm.public.User.where({ email: verfiedEmail }).first()
        : null;

      if (!user) {
        user = await tx.orm.public.User.create({
          name: profile.displayName || profile.username || null,
          email: verfiedEmail,
        });
      }

      await tx.orm.public.SocialAccount.create({
        provider,
        providerAccountId,
        userId: user.id,
      });

      return user;
    });
  } catch (error) {
    // another request may have created this identity concurrently
    const account = await db.orm.public.SocialAccount.where({
      provider,
      providerAccountId,
    })
      .include("user")
      .first();

    if (account) {
      return account.user;
    }

    throw error;
  }
};
