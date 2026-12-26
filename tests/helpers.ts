/** A token with this content; the dashboard does not check signatures. */
export const token = (payload: object) =>
  `x.${Buffer.from(JSON.stringify(payload)).toString("base64url")}.x`;

export const inHours = (hours: number) =>
  Math.floor(Date.now() / 1000) + hours * 3600;
