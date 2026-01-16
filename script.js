// ==========================
// SECTION NAVIGATION
// ==========================
function showSection(id) {
  const sections = document.querySelectorAll('.section-container');
  sections.forEach(sec => sec.style.display = 'none'); // hide all
  document.getElementById(id).style.display = 'block';

  // Active nav link highlight
  document.querySelectorAll('nav a').forEach(a => a.classList.remove('active'));
  const activeLink = document.querySelector(`nav a[onclick="showSection('${id}')"]`);
  if (activeLink) activeLink.classList.add('active');

  // Load results automatically if RESULTS
  if(id==='RESULTS') loadResults();
}

// ==========================
// LOGIN / REGISTER TOGGLE
// ==========================
function showRegister() {
  document.getElementById('loginForm').style.display = 'none';
  document.getElementById('registrationForm').style.display = 'block';
}
function showLogin() {
  document.getElementById('registrationForm').style.display = 'none';
  document.getElementById('loginForm').style.display = 'block';
}
function showAdminRegister() {
  document.getElementById('adminLoginForm').style.display = 'none';
  document.getElementById('adminRegisterForm').style.display = 'block';
}
function showAdminLogin() {
  document.getElementById('adminRegisterForm').style.display = 'none';
  document.getElementById('adminLoginForm').style.display = 'block';
}

// ==========================
// LOCAL STORAGE INIT
// ==========================
if (!localStorage.getItem('users')) localStorage.setItem('users', JSON.stringify([]));
if (!localStorage.getItem('admins')) localStorage.setItem('admins', JSON.stringify([]));
if (!localStorage.getItem('votes')) localStorage.setItem('votes', JSON.stringify({}));
if (!localStorage.getItem('candidatesData')) {
  localStorage.setItem('candidatesData', JSON.stringify({
    "Chairperson": [],
    "Vice Chairperson": [],
    "Secretary General": [],
    "Treasurer": [],
    "Organizing Secretary": []
  }));
}
if (!localStorage.getItem('userVotes')) localStorage.setItem('userVotes', JSON.stringify({}));

// ==========================
// USERS
// ==========================
document.getElementById('loginForm').addEventListener('submit', e => {
  e.preventDefault();
  const user = document.getElementById('username').value.trim();
  const pass = document.getElementById('password').value.trim();
  const users = JSON.parse(localStorage.getItem('users')) || [];
  const found = users.find(u => u.username === user && u.password === pass);
  if (!found) return alert('Invalid username or password!');
  localStorage.setItem('currentUser', user);
  alert(`Welcome ${user}!`);
  showSection('VOTING');
});

document.getElementById('registrationForm').addEventListener('submit', e => {
  e.preventDefault();
  const user = document.getElementById('newUsername').value.trim();
  const pass1 = document.getElementById('newPassword').value;
  const pass2 = document.getElementById('confirmPassword').value;
  if (!user || !pass1 || !pass2) return alert('All fields required!');
  if (pass1 !== pass2) return alert('Passwords do not match!');
  const users = JSON.parse(localStorage.getItem('users')) || [];
  if (users.some(u => u.username === user)) return alert('Username exists!');
  users.push({ username: user, password: pass1 });
  localStorage.setItem('users', JSON.stringify(users));
  alert('Registration successful!');
  showLogin();
});

// ==========================
// ADMIN LOGIN/REGISTER
// ==========================
document.getElementById('adminLoginForm').addEventListener('submit', e => {
  e.preventDefault();
  const adminId = document.getElementById('adminId').value.trim();
  const pass = document.getElementById('adminPassword').value.trim();
  const admins = JSON.parse(localStorage.getItem('admins')) || [];
  const found = admins.find(a => a.adminId === adminId && a.password === pass);
  if(!found) return alert('Invalid Admin ID or password!');
  localStorage.setItem('currentAdmin', adminId);
  document.getElementById('adminNameDisplay').textContent = found.fullName;
  if(found.photo) document.getElementById('adminPhotoDisplay').src = found.photo;
  alert(`Welcome Admin ${found.fullName}!`);
  showSection('ADMIN_DASHBOARD');
});

document.getElementById('adminRegisterForm').addEventListener('submit', e=>{
  e.preventDefault();
  const adminId = document.getElementById('newAdminId').value.trim();
  const fullName = document.getElementById('newAdminUsername').value.trim();
  const pass = document.getElementById('newAdminPassword').value;
  const photoFile = document.getElementById('newAdminPhoto').files[0];
  if(!adminId||!fullName||!pass||!photoFile) return alert('All fields required!');
  const admins = JSON.parse(localStorage.getItem('admins')) || [];
  if(admins.some(a=>a.adminId===adminId)) return alert('Admin ID exists!');
  const reader = new FileReader();
  reader.onload = function(e){
    admins.push({adminId, fullName, password:pass, photo:e.target.result});
    localStorage.setItem('admins', JSON.stringify(admins));
    alert('Admin registered!');
    showAdminLogin();
  };
  reader.readAsDataURL(photoFile);
});

// ==========================
// CANDIDATE MANAGEMENT (Admin)
// ==========================
document.getElementById('addCandidateForm').addEventListener('submit', e=>{
  e.preventDefault();
  const position = e.target.position.value;
  const name = e.target.name.value.trim();
  const photoFile = e.target.photo.files[0];
  if(!position||!name||!photoFile) return alert('All fields required!');
  const candidates = JSON.parse(localStorage.getItem('candidatesData'));
  if(candidates[position].some(c=>c.name===name)) return alert('Candidate already exists!');
  const reader = new FileReader();
  reader.onload = function(e2){
    candidates[position].push({name, photo:e2.target.result});
    localStorage.setItem('candidatesData', JSON.stringify(candidates));
    alert(`${name} added to ${position}`);
  };
  reader.readAsDataURL(photoFile);
});

document.getElementById('deleteCandidateForm').addEventListener('submit', e=>{
  e.preventDefault();
  const position = e.target.position.value.trim();
  const name = e.target.name.value.trim();
  const candidates = JSON.parse(localStorage.getItem('candidatesData'));
  if(!candidates[position]) return alert('Invalid position!');
  const index = candidates[position].findIndex(c=>c.name===name);
  if(index===-1) return alert('Candidate not found!');
  candidates[position].splice(index,1);
  localStorage.setItem('candidatesData', JSON.stringify(candidates));

  // Remove votes
  const votes = JSON.parse(localStorage.getItem('votes'));
  if(votes[position] && votes[position][name] !== undefined){
    delete votes[position][name];
    localStorage.setItem('votes', JSON.stringify(votes));
  }
  alert(`${name} removed from ${position}`);
});

document.getElementById('updateCandidateForm').addEventListener('submit', e=>{
  e.preventDefault();
  const position = e.target.position.value.trim();
  const oldName = e.target.oldName.value.trim();
  const newName = e.target.newName.value.trim();
  const candidates = JSON.parse(localStorage.getItem('candidatesData'));
  if(!candidates[position]) return alert('Invalid position!');
  const candidate = candidates[position].find(c=>c.name===oldName);
  if(!candidate) return alert('Candidate not found!');
  candidate.name = newName;
  localStorage.setItem('candidatesData', JSON.stringify(candidates));

  // Update votes
  const votes = JSON.parse(localStorage.getItem('votes'));
  if(votes[position] && votes[position][oldName] !== undefined){
    votes[position][newName] = votes[position][oldName];
    delete votes[position][oldName];
    localStorage.setItem('votes', JSON.stringify(votes));
  }

  // Update userVotes
  const userVotes = JSON.parse(localStorage.getItem('userVotes'));
  Object.keys(userVotes).forEach(user=>{
    if(userVotes[user][position] && userVotes[user][position][oldName]){
      userVotes[user][position][newName] = userVotes[user][position][oldName];
      delete userVotes[user][position][oldName];
    }
  });
  localStorage.setItem('userVotes', JSON.stringify(userVotes));
  alert(`Candidate ${oldName} updated to ${newName} in ${position}`);
});

// ==========================
// VOTING WITH PHOTOS AND SINGLE VOTE PER POSITION
// ==========================
function showCandidates(position){
  const candidates = JSON.parse(localStorage.getItem('candidatesData'))[position] || [];
  if(candidates.length===0) return alert('No candidates for this position yet!');
  document.getElementById('positionsButtonsContainer').style.display='none';
  document.getElementById('candidatesContainer').style.display='block';
  document.getElementById('selectedPosition').textContent=position;

  const container = document.getElementById('candidateOptions');
  container.innerHTML='';
  const userVotes = JSON.parse(localStorage.getItem('userVotes')) || {};
  const currentUser = localStorage.getItem('currentUser');
  if(currentUser && userVotes[currentUser] && userVotes[currentUser][position]){
    return alert(`You have already submitted the Results for ${position}`);
  }

  candidates.forEach(c=>{
    container.innerHTML += `
      <label class="candidate-option">
        <input type="radio" name="candidate" value="${c.name}" required>
        <img src="${c.photo}" class="candidate-photo">
        <span>${c.name}</span>
      </label>`;
  });
}

function backToPositions(){
  document.getElementById('positionsButtonsContainer').style.display='flex';
  document.getElementById('candidatesContainer').style.display='none';
}

document.getElementById('candidateVoteForm').addEventListener('submit', e=>{
  e.preventDefault();
  const user = localStorage.getItem('currentUser');
  if(!user) return alert('Please login first!');
  const position = document.getElementById('selectedPosition').textContent;
  const selected = document.querySelector('input[name="candidate"]:checked');
  if(!selected) return alert('Select a candidate!');
  const candidate = selected.value;

  // Initialize votes
  const allVotes = JSON.parse(localStorage.getItem('votes')) || {};
  if(!allVotes[position]){
    allVotes[position] = {};
    const candidates = JSON.parse(localStorage.getItem('candidatesData'))[position];
    candidates.forEach(c=>allVotes[position][c.name]=0);
  }

  // User votes tracking
  const userVotes = JSON.parse(localStorage.getItem('userVotes')) || {};
  if(!userVotes[user]) userVotes[user]={};
  if(userVotes[user][position]) return alert(`You have already submitted the Results for ${position}`);

  // Record vote
  allVotes[position][candidate] += 1;
  userVotes[user][position] = true;
  localStorage.setItem('votes', JSON.stringify(allVotes));
  localStorage.setItem('userVotes', JSON.stringify(userVotes));

  alert(`Vote submitted for ${candidate} as ${position}!`);
  backToPositions();
});

function submitAllVotes(){
  if(!localStorage.getItem('currentUser')) return alert('Login first!');
  alert('All votes submitted! Thank you.');
  showSection('RESULTS');
  loadResults();
}

function logoutUser(){ localStorage.removeItem('currentUser'); alert('Logged out'); showSection('HOME'); }
function logoutAdmin(){ localStorage.removeItem('currentAdmin'); alert('Admin logged out'); showSection('HOME'); }

// ==========================
// RESULTS DISPLAY WITH PHOTOS
// ==========================
function loadResults(){
  const resultsContainer = document.getElementById('resultsContainer');
  resultsContainer.innerHTML='';
  const allVotes = JSON.parse(localStorage.getItem('votes'))||{};
  const candidates = JSON.parse(localStorage.getItem('candidatesData'));

  Object.keys(candidates).forEach(position=>{
    const card = document.createElement('div');
    card.className='result-card';

    // Add photos and legend
    let photoLegend = '<div class="photo-legend" style="display:flex;gap:10px;flex-wrap:wrap;margin-bottom:15px">';
    candidates[position].forEach(c=>{
      photoLegend += `<div class="legend-item" style="display:flex;align-items:center;gap:5px">
        <img src="${c.photo}" style="width:40px;height:40px;border-radius:50%;object-fit:cover">
        <span>${c.name}</span>
      </div>`;
    });
    photoLegend += '</div>';

    const canvas = document.createElement('canvas');
    card.innerHTML = `<h4>${position}</h4>${photoLegend}`;
    card.appendChild(canvas);
    resultsContainer.appendChild(card);

    const dataLabels = candidates[position].map(c=>c.name);
    const dataVotes = dataLabels.map(name=> allVotes[position] ? allVotes[position][name] || 0 : 0);

    new Chart(canvas,{
      type:'bar',
      data:{
        labels:dataLabels,
        datasets:[{
          label:'Votes',
          data:dataVotes,
          backgroundColor:dataLabels.map(()=>`#${Math.floor(Math.random()*16777215).toString(16)}`)
        }]
      },
      options:{
        scales:{y:{beginAtZero:true}},
        plugins:{legend:{display:false}}
      }
    });
  });
}

