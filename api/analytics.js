export default function handler(_request, response) {
  return response.status(200).json({
    overview: {
      totalTransfers: 0,
      completedTransfers: 0,
      totalRooms: 0,
      totalFileSize: 0
    },
    avgDuration: { avg: 0, min: 0, max: 0 },
    transfersByStatus: [],
    topFileTypes: []
  });
}
