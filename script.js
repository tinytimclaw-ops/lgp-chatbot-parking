// LGP Chat Bot Parking Search

const AIRPORT_NAMES = {
  LHR: "Heathrow", LGW: "Gatwick", MAN: "Manchester", STN: "Stansted",
  LTN: "Luton", BHX: "Birmingham", EDI: "Edinburgh", BRS: "Bristol",
  NCL: "Newcastle", LBA: "Leeds Bradford", EMA: "East Midlands",
  LPL: "Liverpool", GLA: "Glasgow", EXT: "Exeter", LCY: "London City"
};

const AIRPORTS = [
  {code: "LHR", name: "Heathrow"},
  {code: "LGW", name: "Gatwick"},
  {code: "MAN", name: "Manchester"},
  {code: "STN", name: "Stansted"},
  {code: "LTN", name: "Luton"},
  {code: "BHX", name: "Birmingham"},
  {code: "EDI", name: "Edinburgh"},
  {code: "BRS", name: "Bristol"},
  {code: "NCL", name: "Newcastle"},
  {code: "LBA", name: "Leeds Bradford"},
  {code: "EMA", name: "East Midlands"},
  {code: "LPL", name: "Liverpool"},
  {code: "GLA", name: "Glasgow"},
  {code: "EXT", name: "Exeter"},
  {code: "LCY", name: "London City"}
];

function datePlus(days) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().split("T")[0];
}

function formatDateNice(dateStr) {
  const d = new Date(dateStr);
  const options = { weekday: 'long', day: 'numeric', month: 'long' };
  return d.toLocaleDateString('en-GB', options);
}

// Chat state
let currentStep = 0;
let chatData = {
  airport: null,
  outDate: null,
  outTime: null,
  inDate: null,
  inTime: null
};

const chatSteps = [
  {
    type: "airport",
    botMessage: "👋 Hi there! Let's find you the perfect parking spot. Which airport are you flying from?",
    inputType: "quickReplies",
    options: AIRPORTS.slice(0, 6)
  },
  {
    type: "outDate",
    botMessage: (data) => `Great choice! ${AIRPORT_NAMES[data.airport] || data.airport} it is. When are you dropping off your car?`,
    inputType: "date"
  },
  {
    type: "outTime",
    botMessage: "Perfect! What time will you be dropping off?",
    inputType: "timeSelect"
  },
  {
    type: "inDate",
    botMessage: "Got it! When will you be picking up your car?",
    inputType: "date"
  },
  {
    type: "inTime",
    botMessage: "Almost there! What time will you pick up?",
    inputType: "timeSelect"
  },
  {
    type: "complete",
    botMessage: (data) => `Perfect! Let me find parking options for you at ${AIRPORT_NAMES[data.airport]}. Dropping off on ${formatDateNice(data.outDate)} at ${data.outTime}, and picking up on ${formatDateNice(data.inDate)} at ${data.inTime}.`,
    inputType: "submit"
  }
];

function addBotMessage(text) {
  const messagesContainer = document.getElementById('chatMessages');
  const messageDiv = document.createElement('div');
  messageDiv.className = 'chat-message chat-message-bot';
  messageDiv.innerHTML = `
    <div class="message-avatar">
      <svg viewBox="0 0 24 24" fill="none">
        <path d="M20 7h-4V5c0-1.1-.9-2-2-2h-4c-1.1 0-2 .9-2 2v2H4c-1.1 0-2 .9-2 2v10c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V9c0-1.1-.9-2-2-2zM10 5h4v2h-4V5zm2 12c-2.21 0-4-1.79-4-4s1.79-4 4-4 4 1.79 4 4-1.79 4-4 4z" fill="white"/>
        <circle cx="12" cy="13" r="2" fill="white"/>
      </svg>
    </div>
    <div class="message-bubble message-bubble-bot">${text}</div>
  `;
  messagesContainer.appendChild(messageDiv);
  scrollToBottom();
}

function addUserMessage(text) {
  const messagesContainer = document.getElementById('chatMessages');
  const messageDiv = document.createElement('div');
  messageDiv.className = 'chat-message chat-message-user';
  messageDiv.innerHTML = `
    <div class="message-bubble message-bubble-user">${text}</div>
  `;
  messagesContainer.appendChild(messageDiv);
  scrollToBottom();
}

function showTypingIndicator() {
  const messagesContainer = document.getElementById('chatMessages');
  const typingDiv = document.createElement('div');
  typingDiv.className = 'chat-message chat-message-bot';
  typingDiv.id = 'typingIndicator';
  typingDiv.innerHTML = `
    <div class="message-avatar">
      <svg viewBox="0 0 24 24" fill="none">
        <path d="M20 7h-4V5c0-1.1-.9-2-2-2h-4c-1.1 0-2 .9-2 2v2H4c-1.1 0-2 .9-2 2v10c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V9c0-1.1-.9-2-2-2zM10 5h4v2h-4V5zm2 12c-2.21 0-4-1.79-4-4s1.79-4 4-4 4 1.79 4 4-1.79 4-4 4z" fill="white"/>
        <circle cx="12" cy="13" r="2" fill="white"/>
      </svg>
    </div>
    <div class="message-bubble message-bubble-bot">
      <div class="typing-indicator">
        <span class="typing-dot"></span>
        <span class="typing-dot"></span>
        <span class="typing-dot"></span>
      </div>
    </div>
  `;
  messagesContainer.appendChild(typingDiv);
  scrollToBottom();
}

function hideTypingIndicator() {
  const typingIndicator = document.getElementById('typingIndicator');
  if (typingIndicator) {
    typingIndicator.remove();
  }
}

function scrollToBottom() {
  const messagesContainer = document.getElementById('chatMessages');
  setTimeout(() => {
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
  }, 100);
}

function renderInput(step) {
  const inputArea = document.getElementById('chatInputArea');
  inputArea.innerHTML = '';

  if (step.inputType === 'quickReplies') {
    const repliesDiv = document.createElement('div');
    repliesDiv.className = 'chat-quick-replies';

    step.options.forEach(option => {
      const btn = document.createElement('button');
      btn.className = 'quick-reply-btn';
      btn.textContent = option.name;
      btn.onclick = () => handleQuickReply(option.code, option.name);
      repliesDiv.appendChild(btn);
    });

    // "View all" button
    const viewAllBtn = document.createElement('button');
    viewAllBtn.className = 'quick-reply-btn';
    viewAllBtn.textContent = 'View all airports ▾';
    viewAllBtn.onclick = () => renderAirportSelect();
    repliesDiv.appendChild(viewAllBtn);

    inputArea.appendChild(repliesDiv);
  } else if (step.inputType === 'date') {
    const wrapper = document.createElement('div');
    wrapper.className = 'chat-input-wrapper';

    const input = document.createElement('input');
    input.type = 'date';
    input.className = 'chat-date-input';
    input.min = datePlus(0);
    input.value = step.type === 'outDate' ? datePlus(1) : datePlus(9);
    wrapper.appendChild(input);

    const sendBtn = document.createElement('button');
    sendBtn.className = 'chat-send-btn';
    sendBtn.innerHTML = '<svg viewBox="0 0 24 24" fill="none"><path d="M2 21l21-9L2 3v7l15 2-15 2v7z" fill="white"/></svg>';
    sendBtn.onclick = () => handleDateInput(input.value, step.type);
    wrapper.appendChild(sendBtn);

    inputArea.appendChild(wrapper);
  } else if (step.inputType === 'timeSelect') {
    const wrapper = document.createElement('div');
    wrapper.className = 'chat-input-wrapper';

    const select = document.createElement('select');
    select.className = 'chat-select-input';
    for (let h = 0; h < 24; h++) {
      const time = `${h.toString().padStart(2, '0')}:00`;
      const option = document.createElement('option');
      option.value = time;
      option.textContent = time;
      if ((step.type === 'outTime' && h === 6) || (step.type === 'inTime' && h === 12)) {
        option.selected = true;
      }
      select.appendChild(option);
    }
    wrapper.appendChild(select);

    const sendBtn = document.createElement('button');
    sendBtn.className = 'chat-send-btn';
    sendBtn.innerHTML = '<svg viewBox="0 0 24 24" fill="none"><path d="M2 21l21-9L2 3v7l15 2-15 2v7z" fill="white"/></svg>';
    sendBtn.onclick = () => handleTimeInput(select.value, step.type);
    wrapper.appendChild(sendBtn);

    inputArea.appendChild(wrapper);
  } else if (step.inputType === 'submit') {
    const submitBtn = document.createElement('button');
    submitBtn.className = 'quick-reply-btn';
    submitBtn.style.width = '100%';
    submitBtn.style.padding = '16px';
    submitBtn.style.fontSize = '16px';
    submitBtn.textContent = 'Search Parking Now';
    submitBtn.onclick = submitSearch;
    inputArea.appendChild(submitBtn);
  }
}

function renderAirportSelect() {
  const inputArea = document.getElementById('chatInputArea');
  inputArea.innerHTML = '';

  const wrapper = document.createElement('div');
  wrapper.className = 'chat-input-wrapper';

  const select = document.createElement('select');
  select.className = 'chat-select-input';

  const placeholder = document.createElement('option');
  placeholder.value = '';
  placeholder.textContent = 'Choose your airport...';
  select.appendChild(placeholder);

  AIRPORTS.forEach(airport => {
    const option = document.createElement('option');
    option.value = airport.code;
    option.textContent = airport.name;
    select.appendChild(option);
  });
  wrapper.appendChild(select);

  const sendBtn = document.createElement('button');
  sendBtn.className = 'chat-send-btn';
  sendBtn.innerHTML = '<svg viewBox="0 0 24 24" fill="none"><path d="M2 21l21-9L2 3v7l15 2-15 2v7z" fill="white"/></svg>';
  sendBtn.onclick = () => {
    if (select.value) {
      const airportName = AIRPORTS.find(a => a.code === select.value).name;
      handleQuickReply(select.value, airportName);
    }
  };
  wrapper.appendChild(sendBtn);

  inputArea.appendChild(wrapper);
}

function handleQuickReply(code, name) {
  addUserMessage(name);
  chatData.airport = code;
  nextStep();
}

function handleDateInput(value, type) {
  if (!value) return;
  addUserMessage(formatDateNice(value));
  chatData[type] = value;
  nextStep();
}

function handleTimeInput(value, type) {
  addUserMessage(value);
  chatData[type] = value;
  nextStep();
}

function nextStep() {
  currentStep++;
  if (currentStep >= chatSteps.length) return;

  showTypingIndicator();
  setTimeout(() => {
    hideTypingIndicator();
    const step = chatSteps[currentStep];
    const message = typeof step.botMessage === 'function'
      ? step.botMessage(chatData)
      : step.botMessage;
    addBotMessage(message);
    renderInput(step);
  }, 800);
}

function submitSearch() {
  const urlParams = new URLSearchParams(window.location.search);
  const agent = urlParams.get("agent") || "WY992";
  const flight = urlParams.get("flight") || "default";
  const adcode = urlParams.get("adcode") || "";
  const promotionCode = urlParams.get("promotionCode") || "";

  const host = window.location.host;
  const isLocal = host.startsWith("127") || host.includes("github.io");
  const basedomain = isLocal ? "www.holidayextras.com" : host.replace("www", "app");

  const outTimeEncoded = chatData.outTime.replace(":", "%3A");
  const inTimeEncoded = chatData.inTime.replace(":", "%3A");

  const searchUrl = `https://${basedomain}/static/?selectProduct=cp&#/categories?agent=${agent}&ppts=&customer_ref=&lang=en&adults=2&depart=${chatData.airport}&terminal=&arrive=&flight=${flight}&in=${chatData.inDate}&out=${chatData.outDate}&park_from=${outTimeEncoded}&park_to=${inTimeEncoded}&filter_meetandgreet=&filter_parkandride=&children=0&infants=0&redirectReferal=carpark&from_categories=true&adcode=${adcode}&promotionCode=${promotionCode}`;

  window.location.href = searchUrl;
}

// Initialize
document.addEventListener('DOMContentLoaded', function() {
  const urlParams = new URLSearchParams(window.location.search);
  const locationParam = (urlParams.get("Location") || urlParams.get("location") || "").toUpperCase();

  if (locationParam && AIRPORT_NAMES[locationParam]) {
    chatData.airport = locationParam;
  }

  const airportName = chatData.airport ? AIRPORT_NAMES[chatData.airport] : "Airport";
  document.getElementById('pageTitle').textContent = `${airportName} Parking`;
  document.getElementById('bannerHeadline').textContent =
    `Chat with our friendly ${airportName.toLowerCase()} parking assistant`;

  // Start conversation
  const firstStep = chatSteps[0];
  addBotMessage(firstStep.botMessage);
  renderInput(firstStep);
});
