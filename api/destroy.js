export default function handler(request, response) {
  if (!['POST', 'DELETE'].includes(request.method)) {
    return response.status(405).json({ error: "Method not allowed" });
  }
  return response.status(200).json({ destroyed: true });
}
