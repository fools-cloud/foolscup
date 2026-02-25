// Replace with YOUR Firebase config
const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_PROJECT.firebaseapp.com",
  databaseURL: "https://YOUR_PROJECT-default-rtdb.firebaseio.com",
  projectId: "YOUR_PROJECT",
  storageBucket: "YOUR_PROJECT.appspot.com",
  messagingSenderId: "XXXXXXXXXXXX",
  appId: "1:XXXXXXXXXXXX:web:xxxxxxxxxxxxxxxx"
};

firebase.initializeApp(firebaseConfig);
const db = firebase.database();

const players = {
  black: ["Jon","Noah","Gorman","Letty","Vinnie","Ray","Derek","Sam"],
  red:  ["Peter","Geoff","Guy","Tony D","James","Andrew","Tim","Troy"]
};

const handicaps = {
  Jon:10, Noah:20, Gorman:22, Letty:16, Vinnie:25, Ray:25, Derek:25, Sam:25,
  Peter:18, Geoff:20, Guy:18, TonyD:16, James:25, Andrew:25, Tim:25, Troy:20
};

const day1Matches = [
  {group:"1", format:"2v2", black:["Jon","Noah"], red:["Guy","Tony D"], blackStrokes:10, redStrokes:8+6},
  {group:"2", format:"2v2", black:["Letty","Gorman"], red:["Troy","Peter"], blackStrokes:6, redStrokes:2},
  {group:"3", format:"3v3", black:["Vinnie","Sam","Ray"], red:["James","Andrew","Tim"], blackStrokes:0, redStrokes:0}
];

const day2Matches = [
  {group:"1", black:"Jon",   red:"Peter",   strokesGivenToBlack:8},
  {group:"2", black:"Noah",  red:"Troy",    strokesGivenToBlack:0},
  {group:"3", black:"Gorman",red:"Guy",     strokesGivenToBlack:4},
  {group:"4", black:"Letty", red:"Tony D",  strokesGivenToBlack:0},
  {group:"5", black:"Vinnie",red:"Tim",     strokesGivenToBlack:0},
  {group:"6", black:"Ray",   red:"Geoff",   strokesGivenToBlack:5},
  {group:"7", black:"Derek", red:"James",   strokesGivenToBlack:0},
  {group:"8", black:"Sam",   red:"Andrew",  strokesGivenToBlack:0}
];

const courses = {
  lasColinas: {par:[5,3,4,4,4,4,4,3,4,5,4,3,4,5,3,4,5,4], handicap:[14,16,2,6,10,18,12,4,8,13,15,3,7,1,11,17,9,5]},
  elCampeon:  {par:[5,3,4,4,4,4,4,3,4,5,4,3,4,5,3,4,5,4], handicap:[3,13,11,1,9,7,5,15,17,16,6,14,10,2,18,12,4,8]}
};

function showTab(tab) {
  document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
  document.getElementById(tab).classList.add('active');
}

// Listen for live data
db.ref('matches/day1').on('value', snap => renderDay1(snap.val() || {}));
db.ref('matches/day2').on('value', snap => renderDay2(snap.val() || {}));
db.ref('points').on('value', snap => renderOverall(snap.val() || {black:0, red:0}));

function renderDay1(data) {
  const container = document.getElementById('day1-matches');
  container.innerHTML = '';
  day1Matches.forEach(m => {
    const matchData = data[m.group] || {holes: Array(18).fill({blackNet:0, redNet:0})};
    let blackPoints = 0, redPoints = 0, thru = 0;
    matchData.holes.forEach((h,i) => {
      if (h.blackNet && h.redNet) thru = i+1;
      if (h.blackNet < h.redNet) blackPoints++;
      else if (h.redNet < h.blackNet) redPoints++;
    });
    const status = blackPoints > redPoints ? `Black ${blackPoints-redPoints} up` :
                   redPoints > blackPoints ? `Red ${redPoints-blackPoints} up` : "All square";
    const html = `
      <div class="match">
        <div>Group ${m.group} (${m.format})</div>
        <div class="team black">${m.black.join(" & ")}</div>
        <div class="team red">${m.red.join(" & ")}</div>
        <div>Thru ${thru}: ${status}</div>
        <div>Score: Black ${blackPoints} – Red ${redPoints}</div>
      </div>`;
    container.innerHTML += html;
  });
}

function renderDay2(data) {
  const container = document.getElementById('day2-matches');
  container.innerHTML = '';
  day2Matches.forEach((m,i) => {
    const matchData = data[i+1] || {holes: Array(18).fill({blackGross:0, redGross:0})};
    let blackWins=0, redWins=0, thru=0;
    matchData.holes.forEach((h,j) => {
      if (h.blackGross && h.redGross) thru = j+1;
      const bNet = netScore(h.blackGross, handicaps[m.black], courses.elCampeon.handicap[j], courses.elCampeon.par[j]);
      const rNet = netScore(h.redGross, handicaps[m.red], courses.elCampeon.handicap[j] - m.strokesGivenToBlack, courses.elCampeon.par[j]);
      if (bNet < rNet) blackWins++;
      else if (rNet < bNet) redWins++;
    });
    const status = blackWins > redWins ? `Black ${blackWins-redWins} up` : redWins > blackWins ? `Red ${redWins-blackWins} up` : "All square";
    const html = `
      <div class="match">
        <div>${m.black} vs ${m.red}</div>
        <div>Thru ${thru}: ${status}</div>
      </div>`;
    container.innerHTML += html;
  });
}

function renderOverall(points) {
  document.getElementById('overall-score').innerHTML = `
    <div class="match">
      <div>Black Team: ${points.black || 0} pts</div>
      <div>Red Team: ${points.red || 0} pts</div>
      <div>${points.black >= 6 ? "Black wins!" : points.red >= 6 ? "Red wins!" : "In progress"}</div>
    </div>`;
}

function netScore(gross, hcp, holeHcp, par) {
  if (!gross) return 999;
  let strokes = 0;
  if (holeHcp <= hcp) strokes = 1 + Math.floor((hcp - holeHcp)/18);
  let net = gross - strokes;
  net = Math.min(net, par + 3 + strokes); // triple bogey max net
  return net;
}

// Add your own score entry page or link to Jotform here later