require("dotenv").config();
const express = require("express");
const cors = require("cors");
const { google } = require("googleapis");

const app = express();
app.use(cors());
app.use(express.json());

const SCOPES = ["https://www.googleapis.com/auth/calendar"];
const credentials = require("./credentials.json");

const { client_secret, client_id, redirect_uris } = credentials.web;

const oAuth2Client = new google.auth.OAuth2(
  client_id,
  client_secret,
  redirect_uris[0],
);

//  STEP 1 — AUTHORIZE
async function authorize() {
  const authUrl = oAuth2Client.generateAuthUrl({
    access_type: "offline",
    scope: SCOPES,
  });

  console.log("\n AUTHORIZE THIS APP:");
  console.log(authUrl);
}

authorize();

// STEP 2 — HANDLE CALLBACK
app.get("/auth/google/callback", async (req, res) => {
  const code = req.query.code;

  try {
    const { tokens } = await oAuth2Client.getToken(code);
    oAuth2Client.setCredentials(tokens);

    console.log("Google authorized!");
    res.send("Authorization successful! You can close this tab.");
  } catch (error) {
    console.error(error);
    res.send("Authorization failed");
  }
});

const calendar = google.calendar({
  version: "v3",
  auth: oAuth2Client,
});

// MAIN SCHEDULER ROUTE
app.post("/schedule", async (req, res) => {
  try {
    const { name, email, date, time } = req.body;

    const start = new Date(`${date}T${time}:00`);
    const end = new Date(start.getTime() + 60 * 60 * 1000);

    const event = {
      summary: `Meeting with ${name}`,
      description: "Scheduled via website",
      start: {
        dateTime: start.toISOString(),
        timeZone: "Asia/Kolkata",
      },
      end: {
        dateTime: end.toISOString(),
        timeZone: "Asia/Kolkata",
      },
      attendees: [
        { email: "vaishnavi265388@gmail.com" }, // HOST EMAIL
        { email: email }, // USER EMAIL
      ],
      conferenceData: {
        createRequest: {
          requestId: "meet123",
          conferenceSolutionKey: { type: "hangoutsMeet" },
        },
      },
    };

    const response = await calendar.events.insert({
      calendarId: "primary",
      resource: event,
      conferenceDataVersion: 1,
      sendUpdates: "all", // THIS SENDS EMAILS
    });

    const meetLink = response.data.conferenceData.entryPoints[0].uri;

    res.json({ meetLink });
  } catch (error) {
    console.error(error);
    res.status(500).send("Error scheduling meeting");
  }
});

app.listen(5000, () => console.log("Server running on port 5000"));
