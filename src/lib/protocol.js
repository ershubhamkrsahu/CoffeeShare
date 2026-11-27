export const MessageType = Object.freeze({
  REQUEST_INFO: "RequestInfo",
  INFO: "Info",
  START: "Start",
  CHUNK: "Chunk",
  ACK: "ChunkAck",
  DONE: "Done",
  ERROR: "Error",
  PASSWORD_REQUIRED: "PasswordRequired",
  USE_PASSWORD: "UsePassword",
  PAUSE: "Pause",
  RESUME: "Resume",
  CHAT: "Chat",
});

export const CHUNK_SIZE = 64 * 1024;
export const BUFFER_LIMIT = 2 * 1024 * 1024;
