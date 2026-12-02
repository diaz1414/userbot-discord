import { config } from '../config.ts';
import type { DiscordGuildSummary } from '../types/index.ts';

interface DiscordTokenResponse {
  access_token: string;
  token_type: string;
  expires_in: number;
  scope: string;
}

interface DiscordApiUser {
  id: string;
  username: string;
  global_name?: string | null;
  avatar?: string | null;
  discriminator?: string;
}

interface DiscordApiGuild {
  id: string;
  name: string;
  icon: string | null;
  owner: boolean;
  permissions: string;
}

export function buildDiscordAuthorizeUrl(state: string): string {
  const params = new URLSearchParams({
    client_id: config.discord.clientId,
    redirect_uri: config.discord.redirectUri,
    response_type: 'code',
    scope: 'identify guilds',
    state,
    prompt: 'consent',
  });
  return `https://discord.com/api/oauth2/authorize?${params.toString()}`;
}

export function buildDiscordAvatarUrl(user: {
  id: string;
  avatar?: string | null;
  discriminator?: string;
}): string {
  if (user.avatar) {
    const ext = user.avatar.startsWith('a_') ? 'gif' : 'png';
    return `https://cdn.discordapp.com/avatars/${user.id}/${user.avatar}.${ext}?size=256`;
  }
  const index = Number(BigInt(user.id) >> 22n) % 6;
  return `https://cdn.discordapp.com/embed/avatars/${Math.abs(index)}.png`;
}

export async function exchangeDiscordCode(code: string): Promise<{
  user: {
    discordId: string;
    username: string;
    globalName: string | null;
    avatarUrl: string;
  };
  guilds: DiscordGuildSummary[];
}> {
  const body = new URLSearchParams({
    client_id: config.discord.clientId,
    client_secret: config.discord.clientSecret,
    grant_type: 'authorization_code',
    code,
    redirect_uri: config.discord.redirectUri,
  });

  const tokenRes = await fetch('https://discord.com/api/oauth2/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: body.toString(),
  });

  if (!tokenRes.ok) {
    const errText = await tokenRes.text();
    throw new Error(`Discord token exchange failed (${tokenRes.status}): ${errText}`);
  }

  const tokenData = (await tokenRes.json()) as DiscordTokenResponse;
  const authHeaders = {
    Authorization: `${tokenData.token_type || 'Bearer'} ${tokenData.access_token}`,
  };

  const [userRes, guildsRes] = await Promise.all([
    fetch('https://discord.com/api/users/@me', { headers: authHeaders }),
    fetch('https://discord.com/api/users/@me/guilds', { headers: authHeaders }),
  ]);

  if (!userRes.ok) {
    throw new Error(`Failed to fetch Discord @me profile (${userRes.status})`);
  }

  const rawUser = (await userRes.json()) as DiscordApiUser;
  let guilds: DiscordGuildSummary[] = [];

  if (guildsRes.ok) {
    const rawGuilds = (await guildsRes.json()) as DiscordApiGuild[];
    guilds = rawGuilds.map((g) => ({
      id: g.id,
      name: g.name,
      icon: g.icon,
      owner: Boolean(g.owner),
      permissions: String(g.permissions),
    }));
  }

  return {
    user: {
      discordId: rawUser.id,
      username: rawUser.username,
      globalName: rawUser.global_name ?? null,
      avatarUrl: buildDiscordAvatarUrl(rawUser),
    },
    guilds,
  };
}
