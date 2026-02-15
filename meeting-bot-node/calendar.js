const { google } = require("googleapis");

const calendar = google.calendar("v3");

function getAuthClient(tokens) {
  const oauth2Client = new google.auth.OAuth2(
    process.env.CLIENT_ID,
    process.env.CLIENT_SECRET,
    "http://localhost:5000/auth/google/callback"
  );

  oauth2Client.setCredentials(tokens);
  return oauth2Client;
}

async function createEvent(auth, eventDetails) {
  return await calendar.events.insert({
    auth,
    calendarId: "primary",
    requestBody: eventDetails,
  });
}

module.exports = { getAuthClient, createEvent };
