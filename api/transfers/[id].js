export default function handler(request, response) {
  if (request.method !== "DELETE") {
    return response.status(405).json({ error: "Method not allowed" });
  }
  return response.status(200).json({ deleted: true, id: request.query.id });
}
