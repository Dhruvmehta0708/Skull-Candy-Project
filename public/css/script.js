  // 🎨 Visualizer setup
const canvas = document.getElementById('visualizer');
const ctx = canvas.getContext('2d');
let bars = new Array(50).fill(0).map(() => Math.random() * 100);

function animate() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);   //har bar bars ko clear krne ke lliye
  bars.forEach((bar, i) => {
    ctx.fillStyle = `hsl(${i * 10}, 100%, 60%)`;    //hue saturation and lightness color fill krne ke liye
    ctx.fillRect(i * 10, canvas.height - bar, 8, bar);  //bars ko vertically place krne ke liye
    bars[i] = 50 + Math.sin(Date.now() / 100 + i) * 40;  //.sin is used to continuosly bars ki height ko update krne ke liye
  });
  requestAnimationFrame(animate);
}
animate();


const chillAudio = document.getElementById('chillAudio');
const hypeAudio = document.getElementById('hypeAudio');
const focusAudio = document.getElementById('focusAudio');
const moodDesc = document.getElementById('moodDesc');


function setMood(mood) {
  
  chillAudio.pause(); chillAudio.currentTime = 0;
  hypeAudio.pause(); hypeAudio.currentTime = 0;
  focusAudio.pause(); focusAudio.currentTime = 0;

  
  if (mood === 'chill') {
    chillAudio.play();
    moodDesc.innerText = "🎶 Chill vibes activated. Sit back and relax.";
  } else if (mood === 'hype') {
    hypeAudio.play();
    moodDesc.innerText = "🚀 Hype mode on! Get ready to move.";
  } else if (mood === 'focus') {
    focusAudio.play();
    moodDesc.innerText = "🎯 Focus mode enabled. Stay in the zone.";
  }
}

document.getElementById('soundModal').addEventListener('hidden.bs.modal', function () {
  chillAudio.pause(); chillAudio.currentTime = 0;
  hypeAudio.pause(); hypeAudio.currentTime = 0;
  focusAudio.pause(); focusAudio.currentTime = 0;
  moodDesc.innerText = "Select a mood to experience the vibe.";
});