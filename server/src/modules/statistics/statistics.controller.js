import statisticsService from "./statistics.service.js";

const getStatistics = async (_req, res) => {
  try {
    const result = await statisticsService.getStatistics();

    res.status(200).json({
      message: "Server: Sikeresen lekérted a statisztikákat.",
      data: result,
    });
  } catch (error) {
    console.error("Server: Hiba történt a statisztikák lekérdezésekor.", error);

    res.status(500).json({
      message: "Server: Hiba történt a statisztikák lekérdezésekor.",
    });
  }
};

export default {
  getStatistics,
};
