import express from "express";
import { createServer as createViteServer } from "vite";
import axios from "axios";

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Proxy Routes
  const apiRouter = express.Router();

  apiRouter.get("/master", async (req, res) => {
    try {
      const response = await axios.get("https://studyuk.site/UT/master_cat");
      res.json(response.data);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch master categories" });
    }
  });

  apiRouter.get("/types", async (req, res) => {
    try {
      const { master_id } = req.query;
      const response = await axios.get(`https://studyuk.site/UT/cat_type?master_id=${master_id}`);
      res.json(response.data);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch category types" });
    }
  });

  apiRouter.get("/subcat", async (req, res) => {
    try {
      const { master_id, type_id } = req.query;
      const response = await axios.get(`https://studyuk.site/UT/get_cat?master_id=${master_id}&type_id=${type_id}`);
      res.json(response.data);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch sub categories" });
    }
  });

  apiRouter.get("/courses", async (req, res) => {
    try {
      const { type_id, sub_type_id, page = 1 } = req.query;
      const response = await axios.get(`https://studyuk.site/UT/get_courses?type_id=${type_id}&sub_type_id=${sub_type_id}&page=${page}`);
      res.json(response.data);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch courses" });
    }
  });

  apiRouter.get("/tiles", async (req, res) => {
    try {
      const { course_id } = req.query;
      const response = await axios.get(`https://studyuk.site/UT/get_tiles?course_id=${course_id}`);
      res.json(response.data);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch tiles" });
    }
  });

  apiRouter.get("/comboTiles", async (req, res) => {
    try {
      const { combo_course_id } = req.query;
      const response = await axios.get(`https://studyuk.site/UT/get_combo_tiles?combo_course_id=${combo_course_id}`);
      res.json(response.data);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch combo tiles" });
    }
  });

  apiRouter.get("/layer2", async (req, res) => {
    try {
      const { combo_course_id, subject_id } = req.query;
      const response = await axios.get(`https://studyuk.site/UT/get_layer_two?combo_course_id=${combo_course_id}&subject_id=${subject_id}`);
      res.json(response.data);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch layer 2" });
    }
  });

  apiRouter.get("/layer3", async (req, res) => {
    try {
      const { course_id, subject_id, topic_id } = req.query;
      const response = await axios.get(`https://studyuk.site/UT/get_layer_three_content?course_id=${course_id}&subject_id=${subject_id}&topic_id=${topic_id}`);
      res.json(response.data);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch layer 3" });
    }
  });

  apiRouter.get("/videoMeta", async (req, res) => {
    try {
      const { user_id = 1, item_id, course_id, tile_id } = req.query;
      const response = await axios.get(`https://studyuk.site/UT/get_video_meta?userid=${user_id}&item_id=${item_id}&course_id=${course_id}&tile_id=${tile_id}`);
      res.json(response.data);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch video meta" });
    }
  });

  app.use("/api", apiRouter);

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    // In production, serve static files from dist
    app.use(express.static("dist"));
    app.get("*", (req, res) => {
      res.sendFile("dist/index.html", { root: "." });
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
