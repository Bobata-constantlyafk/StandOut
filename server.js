import express from "express";
import fetch from "node-fetch";
import dotenv from "dotenv";
import cors from "cors";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

app.post("/generate", async (req, res) => {
  const { url } = req.body;

  if (!url) {
    return res.status(400).json({ error: "No URL provided" });
  }

  try {
    const response = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${process.env.OPENAI_API_KEY}`
      },
      body: JSON.stringify({
        model: "gpt-4.1-mini",
        input: [
          {
            role: "system",
            content: [{ type: "input_text", text:
              "Write in a concise, human, slightly informal tone. Avoid corporate clichés." }]
          },
          {
            role: "user",
            content: [{ type: "input_text", text: `
Template:
Dear hiring team at [CM],
I am writing this to express my interest in the [Front-end Developer] position.
I believe I am good for this position because I have 4 years of professional experience working with [JS] and related technologies and total of 6 years of experience as a developer. Furthermore I have experience in [the Gaming industry].
Since 2024, I have been working as a UI Developer at Gameloft Sofia, where I develop and maintain interfaces for large-scale games such as Asphalt and War Planet. My work involves implementing application logic, integrating APIs, working with structured data, and collaborating with developers, designers, and product teams
I have strong hands-on experience with [React,] [Redux], [state management], [bundlers like Vite or Webpack]. I focus on clean, secure, and maintainable code, and I care about building solutions that remain stable and understandable over time. I also have experience working with Git-based workflows, CI/CD pipelines, and automated testing, which helps keep development and releases predictable and reliable.
I would welcome the opportunity to discuss how my experience fits your team and plans. Thank you for your time and consideration.
Kind regards,
Boyan Dechev

Job Posting URL: ${url}

Note: The job description will be extracted from this URL in a future update. For now, use the URL as context reference.

Rewrite the template to match the job.
Keep it natural and human.

TASK:
1. Replace placeholders with relevant info from the job description
2. Lightly adjust text where needed
3. Keep everything else the same
` }]
          }
        ]
      })
    });

    const data = await response.json();
    const resultText = data?.output?.[0]?.content?.[0]?.text;

    if (!resultText) {
      return res.status(500).json({ error: "No output returned from OpenAI API" });
    }

    res.json({ result: resultText });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.listen(3000, () => {
  console.log("Server running on port 3000");
});