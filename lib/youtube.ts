// Accepts watch, short, embed and youtu.be links; returns the 11-character video ID or undefined.
export const youtubeId = (url: string) =>
  url.match(/(?:youtube(?:-nocookie)?\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/)|youtu\.be\/)([\w-]{11})/)?.[1];
