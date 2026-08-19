  // ---------------- data ----------------
  const FRIENDS = [
    {id:'maya', name:'Maya', gradient:'linear-gradient(135deg,#ff9a76,#ff5f8f)'},
    {id:'theo', name:'Theo', gradient:'linear-gradient(135deg,#5ee7df,#4a90ff)'},
    {id:'priya', name:'Priya', gradient:'linear-gradient(135deg,#f6d365,#fda085)'},
    {id:'zoe', name:'Zoe', gradient:'linear-gradient(135deg,#ff6fb1,#7c5cff)'},
    {id:'ava', name:'Ava', gradient:'linear-gradient(135deg,#66e0c0,#2f9e8f)'},
    {id:'sam', name:'Sam', gradient:'linear-gradient(135deg,#7ea8ff,#4356d1)'},
    {id:'jordan', name:'Jordan', gradient:'linear-gradient(135deg,#ffb46b,#ff6f61)'},
    {id:'marcus', name:'Marcus', gradient:'linear-gradient(135deg,#9aa5b1,#5b6572)'},
    {id:'mom', name:'Mom', gradient:'linear-gradient(135deg,#ffb3c6,#ff6f91)'},
    {id:'dad', name:'Dad', gradient:'linear-gradient(135deg,#7fa8d9,#345c85)'},
    {id:'sis', name:'Sis', gradient:'linear-gradient(135deg,#ffd08a,#ff8e6e)'},
  ];
  const GROUPS = [
    {id:'chillgirls', name:'Chill Girls', count:5, members:['maya','priya','zoe','ava']},
    {id:'roomies', name:'Roomies', count:4, members:['theo','sam','jordan']},
    {id:'gymbuddies', name:'Gym Buddies', count:3, members:['theo','marcus']},
    {id:'family', name:'Family', count:4, members:['mom','dad','sis']},
  ];
  const RECAP_BASE = [
    {who:'priya', label:"Priya's guess about you:", prompt:"You'd spend the weekend at the beach", photo:'photo-sunset', status:'Matched!', selfie:'linear-gradient(160deg,#a06bf5,#6b3fd6)'},
    {who:'theo', label:"Theo's guess about Maya:", prompt:"She'd go out with friends", photo:'photo-party', status:'Close enough', selfie:'linear-gradient(160deg,#5ee7df,#4a90ff)'},
  ];

  const state = {
    groupId: null,
    friendId: 'maya',
    promptText: '',
    questSent: false,
    revealed: false,
    reminders: true,
  };

  function friendById(id){ return FRIENDS.find(f=>f.id===id); }
  function groupById(id){ return GROUPS.find(g=>g.id===id); }

  // ---------------- navigation ----------------
  const navStack = ['home'];
  const screens = {};
  document.querySelectorAll('.screen').forEach(el=>{ screens[el.dataset.screen] = el; });

  function renderStack(){
    Object.values(screens).forEach(el=>el.classList.remove('active','behind'));
    const top = navStack[navStack.length-1];
    const prev = navStack[navStack.length-2];
    if(prev && screens[prev]) screens[prev].classList.add('behind');
    if(screens[top]) screens[top].classList.add('active');
  }
  function pushScreen(id){
    if(id==='groups') renderGroups();
    if(id==='reveal') renderReveal();
    if(id==='recap') renderRecap();
    navStack.push(id);
    renderStack();
  }
  function popScreen(){
    if(navStack.length>1) navStack.pop();
    renderStack();
  }
  function goHome(){
    navStack.length = 0;
    navStack.push('home');
    renderHomeCard();
    renderStack();
  }

  // ---------------- home card states ----------------
  let introDismissed = false;
  function renderHomeCard(){
    const feed = document.getElementById('feedList');
    const existing = document.getElementById('rqSlot');
    if(existing) existing.remove();
    const slot = document.createElement('div');
    slot.id = 'rqSlot';

    if(!state.questSent){
      if(!introDismissed){
        slot.innerHTML = introCardHTML();
      } else {
        slot.innerHTML = `<div class="rq-pill-banner" onclick="reopenIntro()">
          <span style="font-size:18px;">✨</span>
          <span class="txt">Real Quest is here — tap to see how it works</span>
        </div>`;
      }
    } else if(state.questSent && !state.revealed){
      const f = friendById(state.friendId);
      const g = groupById(state.groupId);
      slot.innerHTML = `<div class="rq-status-card has-countdown" onclick="pushScreen('reveal')">
        <div class="rq-status-top">
          <span class="avatar avatar-42" style="background:${f.gradient};">${f.name[0]}</span>
          <div class="meta">
            <b>Real Quest submitted</b>
            <span>${f.name}${g ? ' • ' + g.name : ''}</span>
            <span>🔒 Compare Sunday — tap to peek</span>
          </div>
          <svg class="chev" width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M9 6L15 12L9 18" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>
        </div>
        <div class="countdown-row">
          <div class="countdown-unit"><span class="num">0</span><span class="lbl">Days</span></div>
          <span class="countdown-sep">:</span>
          <div class="countdown-unit"><span class="num">0</span><span class="lbl">Hours</span></div>
          <span class="countdown-sep">:</span>
          <div class="countdown-unit"><span class="num">00</span><span class="lbl">Mins</span></div>
          <span class="countdown-sep">:</span>
          <div class="countdown-unit"><span class="num">00</span><span class="lbl">Secs</span></div>
        </div>
      </div>`;
    } else {
      const f = friendById(state.friendId);
      slot.innerHTML = `<div class="rq-status-card ready" onclick="pushScreen('reveal')">
        <span class="avatar avatar-42" style="background:${f.gradient};">${f.name[0]}</span>
        <div class="meta"><b>🔔 Your Real Quest is ready</b><span>Tap to see if your guess about ${f.name} was right</span></div>
        <svg class="chev" width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M9 6L15 12L9 18" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>
      </div>`;
    }
    feed.insertBefore(slot, feed.firstChild);

    const ping = document.getElementById('bellPing');
    ping.style.display = state.revealed ? 'block' : 'none';
  }
  function introCardHTML(){
    return `<div class="rq-intro-card">
      <div class="rq-star"><svg width="24" height="24" viewBox="0 0 24 24" fill="none"><path d="M12 2L14.5 8.5L21 9.3L16 13.8L17.5 20.5L12 17L6.5 20.5L8 13.8L3 9.3L9.5 8.5L12 2Z" fill="#241a02"/></svg></div>
      <h2>Meet Real Quest</h2>
      <p class="lede">A new way to see your friends in real life.</p>
      <div class="rq-steps">
        <div class="rq-step"><div class="bubble"><svg width="15" height="15" viewBox="0 0 24 24" fill="none"><rect x="3" y="7" width="18" height="13" rx="3" stroke="#fff" stroke-width="1.6"/><circle cx="12" cy="13.5" r="3" stroke="#fff" stroke-width="1.6"/></svg></div><div><b>Make real guesses</b><span>about what your friends will do.</span></div></div>
        <div class="rq-step"><div class="bubble"><svg width="15" height="15" viewBox="0 0 24 24" fill="none"><rect x="5" y="11" width="14" height="9" rx="2" stroke="#fff" stroke-width="1.6"/><path d="M8 11V7a4 4 0 018 0v4" stroke="#fff" stroke-width="1.6"/></svg></div><div><b>They won't see it</b><span>until Sunday.</span></div></div>
        <div class="rq-step"><div class="bubble"><svg width="15" height="15" viewBox="0 0 24 24" fill="none"><circle cx="8.5" cy="8" r="2.6" stroke="#fff" stroke-width="1.6"/><circle cx="15.5" cy="9" r="2.1" stroke="#fff" stroke-width="1.6"/><path d="M3.5 18c.5-2.6 2.4-4.3 5-4.3s4.6 1.7 5.1 4.3" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/></svg></div><div><b>Reveal and match</b><span>with posts together.</span></div></div>
      </div>
      <button class="btn btn-primary" onclick="startQuestFlow()">Try Real Quest</button>
      <button class="rq-link" onclick="dismissIntro()">Maybe later</button>
    </div>`;
  }
  function dismissIntro(){ introDismissed = true; renderHomeCard(); }
  function reopenIntro(){ introDismissed = false; renderHomeCard(); }
  function startQuestFlow(){
    renderGroups();
    pushScreen('groups');
  }

  function onBellTap(){
    if(state.revealed) pushScreen('reveal');
    else toast('No new notifications yet.');
  }

  // ---------------- groups screen ----------------
  function renderGroups(){
    const list = document.getElementById('groupsList');
    list.innerHTML = GROUPS.map(g => {
      const avatars = g.members.slice(0,4).map(id=>{
        const f = friendById(id);
        return `<span class="avatar avatar-42" style="background:${f.gradient};">${f.name[0]}</span>`;
      }).join('');
      return `<div class="group-card" onclick="selectGroup('${g.id}')">
        <div class="avatar-cluster">${avatars}</div>
        <div class="meta"><b>${g.name}</b><span>${g.count} members</span></div>
        <svg class="chev" width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M9 6L15 12L9 18" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>
      </div>`;
    }).join('');
  }
  function selectGroup(id){
    state.groupId = id;
    const g = groupById(id);
    state.friendId = g.members[0];
    renderFriendPicker();
    pushScreen('compose');
  }

  // ---------------- compose screen ----------------
  function renderFriendPicker(){
    const f = friendById(state.friendId);
    document.getElementById('friendAvatar').style.background = f.gradient;
    document.getElementById('friendAvatar').textContent = f.name[0];
    document.getElementById('friendName').textContent = f.name;

    const group = groupById(state.groupId);
    const options = group ? group.members.map(friendById) : FRIENDS;

    const dd = document.getElementById('friendDropdown');
    dd.innerHTML = options.map(fr => `
      <div class="friend-option ${fr.id===state.friendId?'selected':''}" onclick="selectFriend('${fr.id}')">
        <span class="avatar avatar-36" style="background:${fr.gradient};">${fr.name[0]}</span>
        <span class="name">${fr.name}</span>
        <svg class="check" width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M5 13L10 18L19 7" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>
      </div>`).join('');

    document.getElementById('promptInput').value = state.promptText;
    onPromptInput();
  }
  function toggleFriendDropdown(){
    document.getElementById('friendSelect').classList.toggle('open');
    document.getElementById('friendDropdown').classList.toggle('open');
  }
  function selectFriend(id){
    state.friendId = id;
    renderFriendPicker();
    toggleFriendDropdown();
  }
  function onPromptInput(){
    const val = document.getElementById('promptInput').value;
    state.promptText = val;
    document.getElementById('charCount').textContent = `${val.length}/80`;
    if(val.trim().length>0){
      document.getElementById('promptInput').classList.remove('error');
      document.getElementById('promptError').classList.remove('show');
    }
  }
  function attemptSend(){
    const val = document.getElementById('promptInput').value.trim();
    const btn = document.getElementById('sendSecretlyBtn');
    if(!val){
      document.getElementById('promptInput').classList.add('error');
      document.getElementById('promptError').classList.add('show');
      return;
    }
    btn.disabled = true;
    btn.innerHTML = `<svg class="spin" width="16" height="16" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="9" stroke="#0a0a0a" stroke-width="2.4" stroke-dasharray="40" stroke-linecap="round" opacity=".9"/></svg> Sending…`;
    setTimeout(()=>{
      state.questSent = true;
      const f = friendById(state.friendId);
      document.getElementById('sentSub').textContent = `${f.name} won't know what you guessed until Sunday.`;
      btn.disabled = false;
      btn.textContent = 'Submit Real Guess';
      pushScreen('sent');
    }, 850);
  }

  // ---------------- reveal ----------------
  function renderReveal(){
    state.revealed = true;
    const f = friendById(state.friendId);
    document.getElementById('revealAvatar').style.background = f.gradient;
    document.getElementById('revealAvatar').textContent = f.name[0];
    document.getElementById('revealName').textContent = `Your guess about ${f.name}:`;
    document.getElementById('revealQuote').textContent = `"${state.promptText || 'Go to the beach'}"`;
    document.getElementById('revealSub').textContent = `See if your guess about ${f.name} was right this week.`;
    renderHomeCard();
  }
  let realmojiPicked = false;
  function pickRealmoji(btn, emoji){
    btn.parentElement.querySelectorAll('.realmoji-btn').forEach(b=>b.classList.remove('selected'));
    btn.classList.add('selected');
    const hint = document.getElementById('realmojiHint');
    if(hint) hint.textContent = 'RealMoji sent ' + (emoji||'');
    toast('RealMoji sent ' + (emoji||'') );
  }

  // ---------------- recap ----------------
  function renderRecap(){
    const f = friendById(state.friendId);
    const mayaEntry = {
      who: f.id, label: `Your guess about ${f.name}:`, prompt: state.promptText || 'Go to the beach',
      photo:'photo-palms', status:'Matched!', selfie:f.gradient, avatarGradient:f.gradient, avatarInitial:f.name[0]
    };
    const entries = [mayaEntry, ...RECAP_BASE.map(e=>{
      const ff = friendById(e.who);
      return {...e, avatarGradient: ff.gradient, avatarInitial: ff.name[0]};
    })];

    const list = document.getElementById('recapList');
    list.innerHTML = entries.map((e,i) => `
      <div class="recap-card" style="margin-bottom:12px;" onclick='openQuestDetail(${i})'>
        <div class="recap-card-main">
          <div class="who">
            <span class="avatar avatar-28" style="background:${e.avatarGradient};">${e.avatarInitial}</span>
            <b>${e.label}</b>
          </div>
          <div class="quote">"${e.prompt}"</div>
          <div class="recap-reactions">
            <span class="mini">😍</span><span class="mini">😂</span><span class="mini">🥲</span>
          </div>
        </div>
        <div class="recap-thumb ${e.photo}" style="aspect-ratio:3/4;">
          <span class="avatar inset-selfie" style="background:${e.selfie};"></span>
          <span class="status-pill">${e.status}</span>
        </div>
      </div>`).join('');

    window.__recapEntries = entries;
  }
  function openQuestDetail(i){
    const e = window.__recapEntries[i];
    document.getElementById('qdTitle').textContent = e.label.replace(':','');
    document.getElementById('qdQuote').textContent = `"${e.prompt}"`;
    const photoEl = document.getElementById('qdPhoto');
    photoEl.className = 'qd-photo ' + e.photo;
    document.getElementById('qdSelfie').style.background = e.selfie;
    openSheet('questDetail');
  }
  function startNextWeek(){
    state.questSent = false;
    state.revealed = false;
    state.promptText = '';
    state.groupId = null;
    introDismissed = true;
    goHome();
    toast('New week, new quest 👋');
  }

  // ---------------- chat sheet ----------------
  function openChat(){
    const f = friendById(state.friendId);
    document.getElementById('chatTitle').textContent = `Talk about it with ${f.name}`;
    const thread = document.getElementById('chatThread');
    thread.innerHTML = `
      <div class="chat-bubble them">omg you actually knew 😭</div>
      <div class="chat-bubble me">I had a feeling!!</div>
      <div class="chat-bubble them">okay your turn next week, I'm coming for you</div>`;
    openSheet('chat');
  }
  function sendChat(){
    const input = document.getElementById('chatInput');
    const val = input.value.trim();
    if(!val) return;
    const thread = document.getElementById('chatThread');
    const bubble = document.createElement('div');
    bubble.className = 'chat-bubble me';
    bubble.textContent = val;
    thread.appendChild(bubble);
    input.value = '';
    thread.scrollTop = thread.scrollHeight;
  }

  // ---------------- settings sheet ----------------
  function toggleReminders(){
    state.reminders = !state.reminders;
    document.getElementById('remindersSwitch').classList.toggle('on', state.reminders);
  }
  function toggleHowItWorks(){
    document.getElementById('howAccordion').classList.toggle('open');
    document.getElementById('howChevron').style.transform =
      document.getElementById('howAccordion').classList.contains('open') ? 'rotate(90deg)' : 'rotate(0)';
  }
  function toggleLeavePanel(){
    document.getElementById('leavePanel').classList.toggle('open');
  }
  function leaveRealQuest(){
    state.questSent = false;
    state.revealed = false;
    state.promptText = '';
    state.groupId = null;
    introDismissed = false;
    closeAllSheets();
    goHome();
    toast('You left Real Quest — you can rejoin anytime.');
  }

  // ---------------- generic sheets ----------------
  function openSheet(name){
    closeAllSheets(true);
    document.getElementById('overlay').classList.add('open');
    const map = {settings:'sheetSettings', chat:'sheetChat', questDetail:'sheetQuestDetail'};
    document.getElementById(map[name]).classList.add('open');
  }
  function closeAllSheets(){
    document.getElementById('overlay').classList.remove('open');
    ['sheetSettings','sheetChat','sheetQuestDetail'].forEach(id=>document.getElementById(id).classList.remove('open'));
    document.getElementById('leavePanel').classList.remove('open');
  }

  // ---------------- toast ----------------
  let toastTimer;
  function toast(msg){
    const t = document.getElementById('toast');
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(()=>t.classList.remove('show'), 2200);
  }

  // ---------------- responsive scale ----------------
  function fitScale(){
    const wrap = document.getElementById('scaleWrap');
    const stage = wrap.closest('.stage');
    const available = stage.clientWidth - 24;
    const scale = Math.min(1, available/390);
    wrap.style.transform = `scale(${scale})`;
    wrap.style.width = (390*scale)+'px';
    wrap.style.height = (844*scale)+'px';
  }
  window.addEventListener('resize', fitScale);

  // ---------------- init ----------------
  renderHomeCard();
  renderGroups();
  renderFriendPicker();
  fitScale();
