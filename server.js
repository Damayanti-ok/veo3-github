import express from "express";
import { GoogleAIFileManager } from "@google/generative-ai/server";

const app = express();
app.use(express.json({ limit: "100mb" }));

// Health check
app.get("/", (_req, res) => res.send("OK"));

// POST /download  { "file": "files/xxxxxxxx" }
app.post("/download", async (req, res) => {
  try {
    const fileId = req.body?.file;
    if (!fileId) return res.status(400).json({ error: "Missing 'file' handle" });

    const fileMgr = new GoogleAIFileManager(process.env.API_KEY);
    const resp = await fileMgr.downloadFile(fileId);        // ← pakai SDK (gratis)
    const buf = Buffer.from(await resp.arrayBuffer());
    res.json({
      filename: `${fileId.replace(/\W+/g, "_")}.mp4`,
      mimeType: "video/mp4",
      base64: buf.toString("base64")
    });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

const port = process.env.PORT || 8080;
app.listen(port, () => console.log("ready on", port));
