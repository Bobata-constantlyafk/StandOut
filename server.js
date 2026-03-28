import express from "express";
import fetch from "node-fetch";
import puppeteer from "puppeteer";
import dotenv from "dotenv";
import cors from "cors";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

async function extractJobDescription(url) {
  const match = url.match(/\/job\/(\d+)/);
  if (!match) throw new Error("Could not extract job ID from URL");
  const jobId = match[1];

  const browser = await puppeteer.launch({
    headless: true,
    args: ["--no-sandbox", "--disable-setuid-sandbox"]
  });

  try {
    const page = await browser.newPage();

    await page.setUserAgent(
      "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"
    );

    await page.goto(url, { waitUntil: "networkidle2", timeout: 15000 });

    const sandboxUrl = `https://www.jobs.bg/job_view_sandboxed.php?job_sid=${jobId}&width=1200`;
    await page.goto(sandboxUrl, { waitUntil: "networkidle2", timeout: 15000 });

    const jobDescription = await page.$eval(
      "div[style*='max-width']",
      (el) => el.innerText.trim()
    );

    return jobDescription;
  } finally {
    await browser.close();
  }
}

app.post("/generate", async (req, res) => {
  const { url } = req.body;

  if (!url) {
    return res.status(400).json({ error: "No URL provided" });
  }

  try {
    const jobDescription = await extractJobDescription(url);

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

Dear hiring team at [Company Name OR omit “at [Company Name]” if not provided],

I am writing to express my interest in the [Job Title] position.

I believe I am a good fit for this role because I have 4 years of professional experience working with [Primary technologies from the job description] and a total of 6 years of experience as a developer. Furthermore, I have experience in [relevant domain based on the job description].

Since 2024, I have been working as a UI Developer at Gameloft Sofia, where I develop and maintain interfaces for games such as Asphalt and War Planet. My work involves implementing application logic, integrating APIs, working with structured data, and collaborating with developers, designers, and product teams.

I have hands-on experience with [ONLY technologies explicitly mentioned in the job description]. I focus on writing clean and maintainable code, and I care about building solutions that remain stable and easy to understand over time. I also have experience working with Git-based workflows and [include CI/CD or testing ONLY if mentioned in the job description].

I am interested in this role because [simple, natural reason based on the product, company, or type of work]. I enjoy working in development because I like problem solving and working with technology.

I would welcome the opportunity to discuss how my experience fits your team and plans.

Thank you for your time and consideration.

Kind regards,
Boyan Dechev

Job Description:
${jobDescription}

Instructions:

Rewrite the template to match the job.
Keep it natural and human.

TASK:

Replace placeholders with relevant info from the job description
If company name is provided → use "Dear hiring team at [Company Name],"
If not → use "Dear hiring team,"
Only include technologies that are explicitly mentioned in the job description (do NOT add or guess anything)
Adjust the domain sentence based on the job:
Gaming → "experience in the gaming industry"
Web → "experience building web applications"
Mobile → "experience developing mobile applications"
If unclear → remove the sentence entirely
Remove buzzwords or vague phrases (e.g. "large-scale", "cutting-edge", "scalable", "international markets", "platforms") unless explicitly required
Keep the structure and wording as close as possible to the original template
Do not add new sentences or ideas beyond small adjustments
Keep the tone professional, clear, and natural (not overly enthusiastic)
Write the motivation sentence in a simple and human way:
Keep it concrete and realistic (e.g. “working on games”, “building web applications”, “improving user interfaces”)
Avoid corporate or abstract phrases (e.g. “platforms”, “ecosystems”, “international markets”, “solutions”)
Prefer short, direct phrasing
Always include a sentence about enjoying development because of problem solving and technology (light rewording allowed)
Keep the motivation to a maximum of 2 sentences total
Do NOT invent personal hobbies or interests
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