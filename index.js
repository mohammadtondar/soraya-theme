// Soraya Theme — sidebar navigation, Explore home, and card-style chat UI for SillyTavern.
import * as personas from '/scripts/personas.js';
import { writeExtensionField, UNSET_VALUE } from '/scripts/extensions.js';

const ctx = () => SillyTavern.getContext();

// Sidebar entries that open an existing SillyTavern drawer.
const DRAWERS = {
    characters: '#rightNavHolder',
    personas: '#persona-management-button',
    worlds: '#WI-SP-button',
    api: '#sys-settings-button',
    ai: '#ai-config-button',
    formatting: '#advanced-formatting-button',
    ui: '#user-settings-button',
    backgrounds: '#backgrounds-button',
    extensions: '#extensions-settings-button',
};

const state = {
    view: 'explore', // 'explore' | 'chat'
    filter: 'all', // 'all' | 'recent' | 'fav' | tag id
    search: '',
    replying: false,
    replyLive: false,
    replyToken: 0,
};

const REPLY_TYPES = new Set(['normal', 'regenerate', 'swipe', 'continue']);

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', '\'': '&#39;' }[c]));

// Layout direction and chrome language follow SillyTavern's UI language
// (localStorage 'language', including explicit "en"). RTL for Persian/Arabic/Hebrew/etc.
// Persian copy only for fa*; every other UI language, including English, uses the English chrome.
const RTL_LANGS = /^(fa|ar|he|ur|iw|sd|ps|ckb|dv|ug)/i;
let DIR = 'ltr';
let LANG = 'en';

const COPY = {
    fa: {
        brand: 'ثریا',
        explore: 'کاوش',
        currentChat: 'گفتگوی فعلی',
        recentChats: 'گفتگوهای اخیر',
        characters: 'مدیریت کاراکترها',
        personas: 'مدیریت پرسونا',
        worlds: 'دنیاها',
        chats: 'گفتگوها',
        settings: 'تنظیمات',
        backgrounds: 'پس‌زمینه‌ها',
        api: 'اتصال API',
        ai: 'تنظیمات پاسخ AI',
        formatting: 'قالب‌بندی',
        ui: 'ظاهر و کاربری',
        extensions: 'افزونه‌ها',
        profileTitle: 'پروفایل',
        myProfile: 'پروفایل من',
        heroTitle: 'دنیای کاراکترهای تو',
        heroText: 'با کاراکترهایی که خودت ساختی گفتگو کن؛ همیشه در دسترس.',
        heroStart: 'شروع گفتگو',
        searchPh: 'جستجوی کاراکتر...',
        togglePanel: 'نمایش/پنهان کردن پنل کاراکتر',
        addFav: 'افزودن به محبوب‌ها',
        favorited: 'محبوب',
        editChar: 'ویرایش کاراکتر',
        statMsgs: 'پیام در این گفتگو',
        statChats: 'گفتگو',
        statLast: 'آخرین گفتگو',
        newChat: 'گفتگوی جدید',
        history: 'تاریخچه',
        replying: 'در حال جواب دادن',
        replyingName: '{name} در حال جواب دادن',
        regen: 'بازتولید',
        continue: 'ادامه',
        today: 'امروز',
        yesterday: 'دیروز',
        daysAgo: '{n} روز پیش',
        monthsAgo: '{n} ماه پیش',
        all: 'همه',
        recent: 'اخیر',
        favorites: 'محبوب‌ها',
        newCharacter: 'ساخت کاراکتر جدید',
        noCharacters: 'کاراکتری پیدا نشد.',
        chatWith: 'گفتگو با {name}',
        userFallback: 'کاربر',
        noChats: 'هنوز گفتگویی نداری.',
        copyParagraph: 'کپی این بند',
        noRecent: 'گفتگوی اخیری وجود ندارد.',
        pickCharacter: 'اول از صفحه‌ی کاوش یک کاراکتر انتخاب کن.',
        copied: 'کپی شد',
        copyFail: 'کپی نشد',
        appearanceTitle: 'ظاهر ثابت (تولید عکس)',
        appearancePh: 'ویژگی‌های ظاهری ثابت کاراکتر که در همه‌ی عکس‌های او تکرار می‌شود. مثال: زن جوان، موهای مشکی بلند و موج‌دار، چشم‌های سبز، پیراهن صورتی',
        negativeTitle: 'صفات ناخواسته (Negative)',
        negativePh: 'چیزهایی که نباید در عکس کاراکتر دیده شود. مثال: چشم آبی, موی کوتاه',
        pfPersonality: 'شخصیت',
        pfPersonalityPh: 'خلق، رفتار و لحن',
        pfPast: 'گذشته',
        pfPastPh: 'کودکی، خانواده و اتفاق‌های مهم',
        pfAge: 'سن',
        pfAgePh: 'مثلاً ۱۷',
        pfInterests: 'علاقه‌ها',
        pfInterestsPh: 'چیزهایی که دوست دارد',
    },
    en: {
        brand: 'Soraya',
        explore: 'Explore',
        currentChat: 'Current chat',
        recentChats: 'Recent chats',
        characters: 'Characters',
        personas: 'Personas',
        worlds: 'Worlds',
        chats: 'Chats',
        settings: 'Settings',
        backgrounds: 'Backgrounds',
        api: 'API connection',
        ai: 'AI response',
        formatting: 'Formatting',
        ui: 'Interface',
        extensions: 'Extensions',
        profileTitle: 'Profile',
        myProfile: 'My profile',
        heroTitle: 'Your characters',
        heroText: 'Chat with the characters you made. They stay right here.',
        heroStart: 'Start chatting',
        searchPh: 'Search characters...',
        togglePanel: 'Show or hide the character panel',
        addFav: 'Favorite',
        favorited: 'Favorited',
        editChar: 'Edit character',
        statMsgs: 'Messages',
        statChats: 'Chats',
        statLast: 'Last chat',
        newChat: 'New chat',
        history: 'History',
        replying: 'Replying',
        replyingName: '{name} is replying',
        regen: 'Regenerate',
        continue: 'Continue',
        today: 'Today',
        yesterday: 'Yesterday',
        daysAgo: '{n} days ago',
        monthsAgo: '{n} months ago',
        all: 'All',
        recent: 'Recent',
        favorites: 'Favorites',
        newCharacter: 'New character',
        noCharacters: 'No characters found.',
        chatWith: 'Chat with {name}',
        userFallback: 'You',
        noChats: 'No chats yet.',
        copyParagraph: 'Copy this paragraph',
        noRecent: 'No recent chats.',
        pickCharacter: 'Pick a character from Explore first.',
        copied: 'Copied',
        copyFail: 'Could not copy',
        appearanceTitle: 'Consistent look (image generation)',
        appearancePh: 'Looks that stay the same in every picture of this character. Example: young woman, long wavy black hair, green eyes, pink dress',
        negativeTitle: 'Unwanted traits (negative)',
        negativePh: 'Things that should not appear. Example: blue eyes, short hair',
        pfPersonality: 'Personality',
        pfPersonalityPh: 'Temper, habits, and voice',
        pfPast: 'Past',
        pfPastPh: 'Childhood, family, and important events',
        pfAge: 'Age',
        pfAgePh: 'For example, 17',
        pfInterests: 'Interests',
        pfInterestsPh: 'Things they like',
    },
};

function tr(key, vars) {
    const table = COPY[LANG] || COPY.en;
    let text = table[key] ?? COPY.en[key] ?? key;
    if (vars) {
        for (const [name, value] of Object.entries(vars)) text = text.replaceAll(`{${name}}`, String(value ?? ''));
    }
    return text;
}

function detectDir() {
    let lang = 'en';
    try { lang = String(localStorage.getItem('language') || navigator.language || 'en').toLowerCase(); } catch { /* ignore */ }
    DIR = RTL_LANGS.test(lang) ? 'rtl' : 'ltr';
    LANG = lang.startsWith('fa') ? 'fa' : 'en';
    document.body.setAttribute('data-ton-dir', DIR);
    document.body.setAttribute('data-ton-lang', LANG);
    return DIR;
}

function sidebarHtml() {
    const item = (key, icon, label, extra = '') =>
        `<button class="ton-nav" data-nav="${key}" ${extra}><i class="fa-solid ${icon} fa-fw"></i><span>${label}</span></button>`;
    return `
    <aside id="ton-side" dir="${DIR}" lang="${LANG}">
        <div class="ton-brand"><span class="ton-logo"><img src="/scripts/extensions/third-party/soraya-theme/logo.png" alt=""></span><span>${tr('brand')}</span></div>
        <nav class="ton-nav-main">
            ${item('explore', 'fa-compass', tr('explore'))}
            ${item('chat', 'fa-comments', tr('currentChat'))}
            ${item('recent', 'fa-clock-rotate-left', tr('recentChats'))}
            <div class="ton-sep"></div>
            ${item('characters', 'fa-address-card', tr('characters'))}
            ${item('personas', 'fa-face-smile', tr('personas'))}
            ${item('worlds', 'fa-book-atlas', tr('worlds'))}
        </nav>
        <div class="ton-chats-head">${tr('chats')}</div>
        <div class="ton-chats"></div>
        <div class="ton-side-bottom">
            <div class="ton-settings" data-open="false">
                <button class="ton-nav" data-nav="settings-toggle"><i class="fa-solid fa-gear fa-fw"></i><span>${tr('settings')}</span><i class="fa-solid fa-chevron-down ton-chev"></i></button>
                <div class="ton-sub">
                    ${item('personas', 'fa-face-smile', tr('personas'), 'data-mobile-only')}
                    ${item('worlds', 'fa-book-atlas', tr('worlds'), 'data-mobile-only')}
                    ${item('backgrounds', 'fa-image', tr('backgrounds'), 'data-mobile-only')}
                    ${item('api', 'fa-plug', tr('api'))}
                    ${item('ai', 'fa-sliders', tr('ai'))}
                    ${item('formatting', 'fa-font', tr('formatting'))}
                    ${item('ui', 'fa-user-gear', tr('ui'))}
                    ${item('extensions', 'fa-cubes', tr('extensions'))}
                </div>
            </div>
            <button class="ton-profile" data-nav="personas" title="${tr('profileTitle')}">
                <img class="ton-profile-img" alt="">
                <div class="ton-profile-text"><b class="ton-profile-name"></b><small>${tr('myProfile')}</small></div>
            </button>
        </div>
    </aside>`;
}

function exploreHtml() {
    return `
    <main id="ton-explore" dir="${DIR}" lang="${LANG}">
        <section class="ton-hero">
            <div class="ton-hero-text">
                <h1>${tr('heroTitle')}</h1>
                <p>${tr('heroText')}</p>
                <button class="ton-hero-btn" data-action="hero-chat"><i class="fa-solid fa-play"></i> <span>${tr('heroStart')}</span></button>
            </div>
            <div class="ton-hero-pic"></div>
        </section>
        <section class="ton-toolbar">
            <div class="ton-chips"></div>
            <label class="ton-search"><i class="fa-solid fa-magnifying-glass"></i><input type="search" placeholder="${tr('searchPh')}"></label>
        </section>
        <section class="ton-grid"></section>
        <section id="soraya-recent" dir="${DIR}">
            <h2 class="soraya-recent-title">${tr('recentChats')}</h2>
            <div class="soraya-recent-list"></div>
        </section>
    </main>`;
}

function charPanelHtml() {
    return `
    <div id="ton-chatbg"></div>
    <button id="ton-cp-toggle" title="${tr('togglePanel')}"><i class="fa-solid fa-table-columns"></i></button>
    <aside id="ton-charpanel" dir="${DIR}" lang="${LANG}">
        <div class="ton-cp-pic">
            <button class="ton-cp-fav" data-action="fav"><i class="fa-regular fa-heart"></i> <span>${tr('addFav')}</span></button>
        </div>
        <div class="ton-cp-info">
            <button class="ton-cp-name" data-action="edit-char" title="${tr('editChar')}"><span></span><i class="fa-solid fa-chevron-right"></i></button>
            <div class="ton-cp-tags"></div>
            <p class="ton-cp-desc"></p>
            <div class="ton-cp-stats">
                <div><b data-stat="msgs">0</b><small>${tr('statMsgs')}</small></div>
                <div><b data-stat="chats">–</b><small>${tr('statChats')}</small></div>
                <div><b data-stat="last">–</b><small>${tr('statLast')}</small></div>
            </div>
            <div class="ton-cp-actions">
                <button data-action="new-chat"><i class="fa-solid fa-plus"></i> ${tr('newChat')}</button>
                <button data-action="history"><i class="fa-solid fa-clock-rotate-left"></i> ${tr('history')}</button>
            </div>
        </div>
    </aside>`;
}

function actionsHtml() {
    return `
    <div id="ton-actions" dir="${DIR}">
        <div id="ton-typing" aria-live="polite">
            <span id="ton-typing-label">${tr('replying')}</span>
            <span class="ton-typing-dots" aria-hidden="true"><i></i><i></i><i></i></span>
        </div>
        <div class="ton-pills">
            <button type="button" data-action="regen"><i class="fa-solid fa-rotate-right"></i> ${tr('regen')}</button>
            <button type="button" data-action="continue"><i class="fa-solid fa-forward"></i> ${tr('continue')}</button>
        </div>
        <div class="ton-mestools"></div>
    </div>`;
}

function getUserAvatarUrl() {
    const av = personas.user_avatar;
    return av ? `User Avatars/${encodeURIComponent(av)}` : 'img/ai4.png';
}

function charImageUrl(ch) {
    return ch?.avatar && ch.avatar !== 'none' ? `characters/${encodeURIComponent(ch.avatar)}` : 'img/ai4.png';
}

function tagline(ch) {
    const c = ctx();
    let text = ch.data?.creator_notes && !/ساخته‌شده از/.test(ch.data.creator_notes) ? ch.data.creator_notes : (ch.personality || ch.description || '');
    try { text = c.substituteParams(text, c.name1, ch.name); } catch { /* ignore */ }
    text = text.replace(/\[[^\]]*\]/g, ' ').replace(/[*_#>`]/g, '').replace(/\s+/g, ' ').trim();
    return text.length > 95 ? text.slice(0, 95) + '…' : text;
}

function charTags(ch) {
    const c = ctx();
    const ids = c.tagMap?.[ch.avatar] || [];
    return ids.map(id => c.tags.find(t => t.id === id)).filter(Boolean);
}

function relativeDate(ts) {
    if (!ts) return '';
    const d = Math.floor((Date.now() - Number(ts)) / 86400000);
    if (d <= 0) return tr('today');
    if (d === 1) return tr('yesterday');
    if (d < 30) return tr('daysAgo', { n: d });
    return tr('monthsAgo', { n: Math.floor(d / 30) });
}

function renderChips() {
    const c = ctx();
    const used = new Set(c.characters.flatMap(ch => (c.tagMap?.[ch.avatar] || [])));
    const tagChips = c.tags.filter(t => used.has(t.id)).map(t => ({ key: t.id, label: t.name }));
    const chips = [
        { key: 'all', label: tr('all') },
        { key: 'recent', label: tr('recent') },
        { key: 'fav', label: tr('favorites') },
        ...tagChips,
    ];
    $('#ton-explore .ton-chips').html(chips.map(ch =>
        `<button class="ton-chip ${state.filter === ch.key ? 'active' : ''}" data-filter="${esc(ch.key)}">${esc(ch.label)}</button>`).join(''));
}

function filteredCharacters() {
    const c = ctx();
    let list = c.characters.map((ch, i) => ({ ch, i }));
    const q = state.search.trim().toLowerCase();
    if (q) list = list.filter(({ ch }) => `${ch.name} ${ch.description} ${ch.personality}`.toLowerCase().includes(q));
    if (state.filter === 'fav') list = list.filter(({ ch }) => ch.fav || ch.data?.extensions?.fav);
    else if (state.filter === 'recent') list = list.filter(({ ch }) => ch.date_last_chat).sort((a, b) => b.ch.date_last_chat - a.ch.date_last_chat);
    else if (state.filter !== 'all') list = list.filter(({ ch }) => (c.tagMap?.[ch.avatar] || []).includes(state.filter));
    if (state.filter === 'all') list.sort((a, b) => (b.ch.date_last_chat || 0) - (a.ch.date_last_chat || 0));
    return list;
}

function renderGrid() {
    const list = filteredCharacters();
    const cards = list.map(({ ch, i }) => {
        const tags = charTags(ch).slice(0, 3).map(t => `<span class="ton-tag">${esc(t.name)}</span>`).join('');
        const last = relativeDate(ch.date_last_chat);
        return `
        <article class="ton-card" data-chid="${i}" tabindex="0">
            <img loading="lazy" src="${charImageUrl(ch)}" alt="">
            <div class="ton-card-shade"></div>
            <div class="ton-card-body">
                ${last ? `<div class="ton-card-meta"><i class="fa-regular fa-comment"></i> ${last}</div>` : ''}
                <h3>${esc(ch.name)}</h3>
                <p>${esc(tagline(ch))}</p>
                <div class="ton-card-tags">${tags}</div>
            </div>
        </article>`;
    }).join('');
    const create = `
        <article class="ton-card ton-card-new" data-action="create" tabindex="0">
            <div class="ton-new-inner"><i class="fa-solid fa-plus"></i><span>${tr('newCharacter')}</span></div>
        </article>`;
    $('#ton-explore .ton-grid').html(cards + create + (list.length ? '' : `<div class="ton-empty">${tr('noCharacters')}</div>`));
}

function renderHero() {
    const c = ctx();
    const recent = [...c.characters].sort((a, b) => (b.date_last_chat || 0) - (a.date_last_chat || 0))[0];
    const $hero = $('#ton-explore .ton-hero');
    if (!recent) { $hero.find('.ton-hero-btn').hide(); return; }
    const idx = c.characters.indexOf(recent);
    $hero.find('.ton-hero-btn').show().attr('data-chid', idx).find('span').text(tr('chatWith', { name: recent.name }));
    $hero.find('.ton-hero-pic').css('background-image', `url("${charImageUrl(recent)}")`);
}

function renderProfile() {
    $('#ton-side .ton-profile-img').attr('src', getUserAvatarUrl());
    $('#ton-side .ton-profile-name').text(ctx().name1 || tr('userFallback'));
}

function renderChatList() {
    const c = ctx();
    const list = c.characters
        .map((ch, i) => ({ ch, i }))
        .filter(({ ch }) => ch.date_last_chat)
        .sort((a, b) => b.ch.date_last_chat - a.ch.date_last_chat)
        .slice(0, 12);
    const current = String(c.characterId ?? '');
    $('#ton-side .ton-chats').html(list.map(({ ch, i }) => `
        <button class="ton-chat-item ${String(i) === current && state.view === 'chat' ? 'active' : ''}" data-chid="${i}" title="${esc(ch.name)}">
            <img src="${charImageUrl(ch)}" alt=""><span>${esc(ch.name)}</span>
        </button>`).join('') || `<div class="ton-chats-empty">${tr('noChats')}</div>`);
}

let chatCountReq = 0;
async function renderCharPanel() {
    const c = ctx();
    const ch = c.characters[c.characterId];
    if (!ch) return;
    const img = charImageUrl(ch);
    $('#ton-charpanel .ton-cp-pic').css('background-image', `url("${img}")`);
    $('#ton-chatbg').css('background-image', `url("${img}")`);
    $('#ton-charpanel .ton-cp-name span').text(ch.name);
    $('#ton-charpanel .ton-cp-tags').html(charTags(ch).map(t => `<span class="ton-tag">${esc(t.name)}</span>`).join(''));
    $('#ton-charpanel .ton-cp-desc').text(tagline(ch));
    $('#ton-charpanel [data-stat="msgs"]').text((c.chat || []).filter(m => !m.is_system).length);
    $('#ton-charpanel [data-stat="last"]').text(relativeDate(ch.date_last_chat) || '–');
    renderFav(isFav(ch));
    const req = ++chatCountReq;
    try {
        const r = await fetch('/api/characters/chats', { method: 'POST', headers: c.getRequestHeaders(), body: JSON.stringify({ avatar_url: ch.avatar, simple: true }) });
        const data = await r.json();
        if (req === chatCountReq) $('#ton-charpanel [data-stat="chats"]').text(Array.isArray(data) ? data.length : Object.keys(data || {}).length);
    } catch { /* ignore */ }
}

function isFav(ch) {
    return !!(ch && (ch.fav === true || ch.fav === 'true' || ch.data?.extensions?.fav));
}

function renderFav(on) {
    $('#ton-charpanel .ton-cp-fav')
        .toggleClass('on', on)
        .find('i').attr('class', on ? 'fa-solid fa-heart' : 'fa-regular fa-heart').end()
        .find('span').text(on ? tr('favorited') : tr('addFav'));
}

function toggleFav() {
    // SillyTavern's own favorite button edits the currently selected character and saves it.
    const $btn = $('#favorite_button');
    if (!$btn.length) return;
    const next = !$btn.hasClass('fav_on');
    $btn.trigger('click');
    renderFav(next);
}

// Small per-paragraph copy buttons in character replies.
function decorateParagraphs() {
    document.querySelectorAll('#chat .mes[is_user="false"] .mes_text > p').forEach(p => {
        if (p.querySelector(':scope > .ton-ptools') || !p.textContent.trim()) return;
        const tools = document.createElement('span');
        tools.className = 'ton-ptools';
        tools.contentEditable = 'false';
        tools.innerHTML = `<button class="ton-pcopy" title="${esc(tr('copyParagraph'))}"><i class="fa-regular fa-copy"></i></button>`;
        p.prepend(tools);
    });
}

let decorateTimer = null;
function scheduleDecorate() {
    clearTimeout(decorateTimer);
    decorateTimer = setTimeout(() => { decorateParagraphs(); updateActions(); }, 120);
}

function applyPanelPref() {
    document.body.classList.toggle('ton-cp-hidden', localStorage.getItem('ton_cp_hidden') === '1');
}

function isGenerating() {
    return document.body.dataset.generating === 'true' || $('#mes_stop').is(':visible');
}

function replyLabel() {
    const name = String(ctx().name2 || '').trim();
    if (!name || name === 'SillyTavern System') return tr('replying');
    return tr('replyingName', { name });
}

function clearReply() {
    state.replying = false;
    state.replyLive = false;
    state.replyToken++;
    clearTimeout(state.replyTimer);
    updateActions();
}

// Show the status immediately, then drop it if a reply never actually starts.
function expectReply() {
    if (state.view !== 'chat') return;
    state.replying = true;
    const token = ++state.replyToken;
    updateActions();
    clearTimeout(state.replyTimer);
    state.replyTimer = setTimeout(() => {
        if (state.replyToken !== token || state.replyLive || isGenerating()) return;
        state.replying = false;
        updateActions();
    }, 3000);
}

function watchReply() {
    clearTimeout(state.replyTimer);
    const token = state.replyToken;
    const started = Date.now();
    let sawBusy = false;
    const tick = () => {
        if (state.replyToken !== token) return;
        const busy = isGenerating();
        if (busy) sawBusy = true;
        const gaveUp = !sawBusy && Date.now() - started > 20000;
        if ((sawBusy && !busy) || gaveUp) {
            clearReply();
            return;
        }
        state.replyTimer = setTimeout(tick, 300);
    };
    state.replyTimer = setTimeout(tick, 300);
}

function updateActions() {
    const c = ctx();
    const last = (c.chat || []).filter(m => !m.is_system).at(-1);
    const replying = state.replying && state.view === 'chat';
    const inChat = state.view === 'chat' && (!!last || replying);
    $('#ton-actions').toggleClass('show', inChat);
    $('#ton-actions').toggleClass('replying', replying);
    $('#ton-typing-label').text(replyLabel());
    const showPills = inChat && !replying && !!last && !last.is_user;
    $('#ton-actions .ton-pills').css('display', showPills ? 'flex' : 'none');
    $('#ton-actions [data-action]').prop('disabled', replying || isGenerating());
    if (replying) $('#ton-actions .ton-mestools').empty();
    else renderMesTools();
}

// New candidate of the last reply. Uses SillyTavern's swipe, so the previous text stays and can be switched back to.
function rerollLastMessage() {
    const swipe = document.querySelector('#chat .mes.last_mes .swipe_right');
    if (!swipe) return;
    $(swipe).trigger('click');
}

// Next reply as its own message. The current reply stays as it is, and any draft in the box is kept.
function continueLastMessage() {
    $('#option_continue').trigger('click');
}

// Proxy buttons for the last message's own toolbar, shown in the bottom row.
// Each proxy clicks the real SillyTavern button, so all built-in behaviour keeps working.
function renderMesTools() {
    const $box = $('#ton-actions .ton-mestools').empty();
    const lastMes = document.querySelector('#chat .mes.last_mes');
    if (!lastMes) return;
    const buttons = [...lastMes.querySelectorAll('.mes_buttons .mes_button')]
        .filter(b => !b.classList.contains('extraMesButtonsHint') && getComputedStyle(b).display !== 'none');
    buttons.forEach((real, i) => {
        const icon = [...real.classList].filter(c => c.startsWith('fa-')).join(' ');
        const title = real.getAttribute('title') || '';
        $('<button class="ton-mestool"></button>')
            .attr({ title, 'data-idx': i })
            .html(`<i class="${icon}"></i>`)
            .on('click', (e) => { e.stopPropagation(); $(real).trigger('click'); setTimeout(updateActions, 300); })
            .appendTo($box);
    });
}

function renderChatSide() {
    renderChatList();
    if (state.view === 'chat') { renderCharPanel(); updateActions(); }
}

function renderExplore() {
    renderHero();
    renderChips();
    renderGrid();
}

// A separate "recent chats" view inside the Explore column, distinct from the character grid.
function renderRecentList() {
    const c = ctx();
    const list = c.characters
        .map((ch, i) => ({ ch, i }))
        .filter(({ ch }) => ch.date_last_chat)
        .sort((a, b) => b.ch.date_last_chat - a.ch.date_last_chat);
    const $list = $('#soraya-recent .soraya-recent-list').empty();
    if (!list.length) {
        $list.html(`<div class="ton-empty">${tr('noRecent')}</div>`);
        return;
    }
    $list.html(list.map(({ ch, i }) => `
        <button class="soraya-recent-item" data-chid="${i}">
            <img src="${charImageUrl(ch)}" alt="">
            <div class="soraya-recent-body">
                <b>${esc(ch.name)}</b>
                <small>${esc(tagline(ch)) || '&nbsp;'}</small>
            </div>
            <span class="soraya-recent-date">${relativeDate(ch.date_last_chat)}</span>
        </button>`).join(''));
}

function hasActiveChat() {
    const c = ctx();
    return c.characterId !== undefined && c.characterId !== null || !!c.groupId;
}

function setView(view) {
    if (view === 'chat' && !hasActiveChat()) {
        toastr.info(tr('pickCharacter'));
        view = 'explore';
    }
    state.view = view;
    const exploreRegion = view === 'explore' || view === 'recent';
    document.body.classList.toggle('ton-view-chat', view === 'chat');
    document.body.classList.toggle('ton-view-explore', exploreRegion);
    document.body.classList.toggle('ton-view-recent', view === 'recent');
    if (view === 'explore') renderExplore();
    if (view === 'recent') renderRecentList();
    renderChatSide();
    syncActive();
}

function openDrawers() {
    return $('#top-settings-holder .drawer-content.openDrawer').not('.pinnedOpen');
}

function closeAllDrawers() {
    openDrawers().each(function () {
        $(this).closest('.drawer').children('.drawer-toggle').trigger('click');
    });
}

function toggleDrawer(key) {
    const $drawer = $(DRAWERS[key]);
    if (!$drawer.length) return;
    $drawer.children('.drawer-toggle').trigger('click');
    setTimeout(syncActive, 50);
}

function syncActive() {
    $('#ton-side .ton-nav, #ton-side .ton-profile').removeClass('active');
    let activeDrawer = null;
    for (const [key, sel] of Object.entries(DRAWERS)) {
        if ($(sel).find('> .drawer-content, .drawer-content').first().hasClass('openDrawer')) { activeDrawer = key; break; }
    }
    if (activeDrawer) {
        $(`#ton-side [data-nav="${activeDrawer}"]`).addClass('active');
        if (['api', 'ai', 'formatting', 'ui', 'backgrounds', 'extensions'].includes(activeDrawer)) {
            $('#ton-side .ton-settings').attr('data-open', 'true');
        }
    } else {
        $(`#ton-side .ton-nav[data-nav="${state.view}"]`).addClass('active');
    }
}

function openCharacter(chid) {
    const c = ctx();
    closeAllDrawers();
    if (String(c.characterId) === String(chid)) { setView('chat'); return; }
    c.selectCharacterById(Number(chid));
    // CHAT_CHANGED switches to chat view once loaded.
}

function createCharacter() {
    const $panel = $('#rightNavHolder .drawer-content');
    if (!$panel.hasClass('openDrawer')) toggleDrawer('characters');
    setTimeout(() => $('#rm_button_create').trigger('click'), 150);
}

function bindEvents() {
    $(document).on('click', '#ton-side [data-nav]', function () {
        const nav = $(this).data('nav');
        if (nav === 'settings-toggle') {
            const $s = $('#ton-side .ton-settings');
            $s.attr('data-open', $s.attr('data-open') === 'true' ? 'false' : 'true');
            return;
        }
        $('#ton-side .ton-settings').attr('data-open', 'false');
        if (nav === 'explore' || nav === 'chat' || nav === 'recent') {
            closeAllDrawers();
            setView(nav);
            return;
        }
        toggleDrawer(nav);
    });

    $(document).on('click', (e) => {
        if (window.matchMedia('(max-width: 700px)').matches && !$(e.target).closest('#ton-side').length) {
            $('#ton-side .ton-settings').attr('data-open', 'false');
        }
    });

    $(document).on('click keydown', '#ton-explore .ton-card', function (e) {
        if (e.type === 'keydown' && e.key !== 'Enter') return;
        if ($(this).data('action') === 'create') return createCharacter();
        openCharacter($(this).data('chid'));
    });
    $(document).on('click', '#ton-explore .ton-hero-btn', function () { openCharacter($(this).attr('data-chid')); });
    $(document).on('click', '#ton-side .ton-chat-item', function () { openCharacter($(this).data('chid')); });
    $(document).on('click', '#soraya-recent .soraya-recent-item', function () { openCharacter($(this).data('chid')); });
    $(document).on('click', '#ton-charpanel [data-action]', function () {
        const a = $(this).data('action');
        if (a === 'edit-char') {
            const $panel = $('#rightNavHolder .drawer-content');
            if (!$panel.hasClass('openDrawer')) toggleDrawer('characters');
        } else if (a === 'new-chat') {
            $('#option_start_new_chat').trigger('click');
        } else if (a === 'history') {
            $('#option_select_chat').trigger('click');
        } else if (a === 'fav') {
            toggleFav();
        }
    });
    $(document).on('click', '#ton-cp-toggle', () => {
        localStorage.setItem('ton_cp_hidden', document.body.classList.contains('ton-cp-hidden') ? '0' : '1');
        applyPanelPref();
    });
    $(document).on('click', '#chat .ton-pcopy', async function (e) {
        e.stopPropagation();
        const p = this.closest('p');
        const clone = p.cloneNode(true);
        clone.querySelectorAll('.ton-ptools').forEach(t => t.remove());
        try {
            await navigator.clipboard.writeText(clone.textContent.trim());
            toastr.success(tr('copied'), '', { timeOut: 1200 });
        } catch {
            toastr.error(tr('copyFail'));
        }
    });
    $(document).on('click', '#ton-actions [data-action]', function (e) {
        e.preventDefault();
        if (this.disabled || isGenerating() || state.replying) return;
        const a = $(this).data('action');
        if (a === 'regen') { expectReply(); rerollLastMessage(); }
        else if (a === 'continue') { expectReply(); continueLastMessage(); }
    });
    $(document).on('click', '#send_but', () => expectReply());
    $(document).on('keydown', '#send_textarea', function (e) {
        if (e.key === 'Enter' && !e.shiftKey && !e.isComposing && this.value.trim()) expectReply();
    });
    $(document).on('click', '#ton-explore .ton-chip', function () {
        state.filter = String($(this).data('filter'));
        renderChips(); renderGrid();
    });
    $(document).on('input', '#ton-explore .ton-search input', function () {
        state.search = this.value; renderGrid();
    });

    const { eventSource, eventTypes } = ctx();
    eventSource.on(eventTypes.CHAT_CHANGED, () => {
        if (!isGenerating()) clearReply();
        if (hasActiveChat() && state.pendingInit !== true) setView('chat');
        else if (state.view === 'explore') renderExplore();
        renderProfile();
        setTimeout(scheduleDecorate, 200);
    });
    for (const ev of [eventTypes.CHARACTER_EDITED, eventTypes.CHARACTER_DELETED, eventTypes.CHARACTER_RENAMED, eventTypes.CHARACTER_PAGE_LOADED]) {
        if (ev) eventSource.on(ev, () => { if (state.view === 'explore') renderExplore(); });
    }
    for (const ev of ['MESSAGE_RECEIVED', 'MESSAGE_SENT', 'MESSAGE_DELETED', 'MESSAGE_SWIPED', 'GENERATION_STARTED', 'GENERATION_ENDED', 'GENERATION_STOPPED', 'CHARACTER_MESSAGE_RENDERED', 'USER_MESSAGE_RENDERED']) {
        if (!eventTypes[ev]) continue;
        eventSource.on(eventTypes[ev], (type, _params, dryRun) => {
            if (ev === 'GENERATION_STARTED' && !dryRun && REPLY_TYPES.has(type)) {
                state.replying = true;
                state.replyLive = true;
                state.replyToken++;
                updateActions();
                watchReply();
            }
            if (ev === 'GENERATION_ENDED' || ev === 'GENERATION_STOPPED') clearReply();
            setTimeout(() => {
                updateActions();
                $('#ton-charpanel [data-stat="msgs"]').text((ctx().chat || []).filter(m => !m.is_system).length);
            }, 50);
        });
    }
    for (const ev of ['GENERATION_ENDED', 'MESSAGE_RECEIVED']) {
        if (eventTypes[ev]) eventSource.on(eventTypes[ev], () => setTimeout(renderChatList, 300));
    }
    if (eventTypes.PERSONA_CHANGED) eventSource.on(eventTypes.PERSONA_CHANGED, renderProfile);
    eventSource.on(eventTypes.SETTINGS_UPDATED, renderProfile);

    // Keep sidebar highlight in sync when drawers open/close by other means.
    const obs = new MutationObserver(() => syncActive());
    document.querySelectorAll('#top-settings-holder .drawer-content').forEach(el => obs.observe(el, { attributes: true, attributeFilter: ['class'] }));
}

// ===== Character Appearance — persistent look for image generation =====
// Adds an "Appearance" section to SillyTavern's character editor. Values are stored
// exactly where the built-in Image Generation extension looks for them:
//   live session: extension_settings.sd.character_prompts[key] (+ character_negative_prompts)
//   character card: data.extensions.sd_character_prompt = { positive, negative }
// so every image generated of that character (portrait, in-chat, /imagine, swipes)
// automatically gets the same look.

function appearanceSectionHtml() {
    return `
    <div id="soraya-appearance-div">
        <h4 class="flex-container alignItemsBaseline">
            <span>${tr('appearanceTitle')}</span>
            <i class="editor_maximize fa-solid fa-maximize right_menu_button" data-for="soraya_sd_appearance" title="Expand the editor"></i>
        </h4>
        <textarea id="soraya_sd_appearance" class="text_pole" rows="3" autocomplete="off" placeholder="${esc(tr('appearancePh'))}"></textarea>
        <h4 class="flex-container alignItemsBaseline">
            <span>${tr('negativeTitle')}</span>
            <i class="editor_maximize fa-solid fa-maximize right_menu_button" data-for="soraya_sd_negative" title="Expand the editor"></i>
        </h4>
        <textarea id="soraya_sd_negative" class="text_pole" rows="2" autocomplete="off" placeholder="${esc(tr('negativePh'))}"></textarea>
    </div>`;
}

const appearanceState = { createBuffer: { positive: '', negative: '' }, pendingCreate: false, pendingCardWrite: null };

function sdSettings() {
    const es = ctx().extensionSettings;
    if (!es.sd) es.sd = {};
    if (es.sd.character_prompts === undefined) es.sd.character_prompts = {};
    if (es.sd.character_negative_prompts === undefined) es.sd.character_negative_prompts = {};
    return es.sd;
}

function editorChid() {
    const fromForm = Number($('.open_alternate_greetings').data('chid'));
    if (Number.isInteger(fromForm) && fromForm >= 0) return fromForm;
    const c = ctx();
    return c.characterId ?? null;
}

function charKey(chid) {
    const ch = ctx().characters[chid];
    return ch?.avatar ? String(ch.avatar).replace(/\.[^/.]+$/, '') : '';
}

function refreshAppearanceFields() {
    const $pos = $('#soraya_sd_appearance');
    const $neg = $('#soraya_sd_negative');
    if (!$pos.length) return;
    if ($('#form_create').attr('actiontype') === 'createcharacter') {
        $pos.val(appearanceState.createBuffer.positive);
        $neg.val(appearanceState.createBuffer.negative);
        return;
    }
    const chid = editorChid();
    const ch = ctx().characters[chid];
    if (!ch) { $pos.val(''); $neg.val(''); return; }
    const sd = sdSettings();
    const key = charKey(chid);
    const shared = ch.data?.extensions?.sd_character_prompt;
    let positive = key ? (sd.character_prompts[key] || '') : '';
    let negative = key ? (sd.character_negative_prompts[key] || '') : '';
    if (!positive && typeof shared?.positive === 'string') positive = shared.positive;
    if (!negative && typeof shared?.negative === 'string') negative = shared.negative;
    $pos.val(positive);
    $neg.val(negative);
}

// Keep typed values in the create buffer while the editor is open (mirrors create_save).
function onAppearanceInput() {
    if ($('#form_create').attr('actiontype') === 'createcharacter') {
        appearanceState.createBuffer.positive = String($('#soraya_sd_appearance').val());
        appearanceState.createBuffer.negative = String($('#soraya_sd_negative').val());
    }
}

async function saveAppearance(chid, positive, negative) {
    const sd = sdSettings();
    const key = charKey(chid);
    if (!key) return;
    positive = positive.trim();
    negative = negative.trim();
    if (positive) sd.character_prompts[key] = positive; else delete sd.character_prompts[key];
    if (negative) sd.character_negative_prompts[key] = negative; else delete sd.character_negative_prompts[key];
    ctx().saveSettingsDebounced();
    await writeAppearanceToCard(chid, positive, negative);
}

// The card write must happen AFTER SillyTavern's own form save, otherwise the /edit
// request (which rewrites the whole card from the form's json_data) clobbers it.
async function writeAppearanceToCard(chid, positive, negative) {
    try {
        // Persist on the character card (same field the Image Generation extension shares).
        await writeExtensionField(chid, 'sd_character_prompt', (positive || negative) ? { positive, negative } : UNSET_VALUE);
    } catch (e) {
        console.warn('Soraya: failed to write sd_character_prompt to card', e);
    }
}

const PERSONA_FIELDS = [
    { key: 'personality', labelKey: 'pfPersonality', rows: 8, placeholderKey: 'pfPersonalityPh' },
    { key: 'past', labelKey: 'pfPast', rows: 4, placeholderKey: 'pfPastPh' },
    { key: 'age', labelKey: 'pfAge', rows: 1, placeholderKey: 'pfAgePh' },
    { key: 'interests', labelKey: 'pfInterests', rows: 3, placeholderKey: 'pfInterestsPh' },
];

function personaFieldsHtml() {
    const fields = PERSONA_FIELDS.map(field => `
        <h4 class="soraya-persona-label">${tr(field.labelKey)}</h4>
        <textarea class="text_pole textarea_compact soraya-persona-field" data-field="${field.key}" rows="${field.rows}" placeholder="${esc(tr(field.placeholderKey))}"></textarea>
    `).join('');
    return `<div id="soraya-persona-fields">${fields}</div>`;
}

// Prompt prefixes stay Persian. The persona text is what the model reads, and it must not
// be rewritten just because the interface language changed.
function composePersona(profile) {
    return PERSONA_FIELDS
        .map(field => {
            const value = String(profile[field.key] || '').trim();
            return value ? `${COPY.fa[field.labelKey]}: ${value}` : '';
        })
        .filter(Boolean)
        .join('\n\n');
}

let personaWriteLock = false;

function loadPersonaFields() {
    if (personaWriteLock || !$('#soraya-persona-fields').length) return;
    const id = personas.user_avatar;
    const stored = ctx().powerUserSettings?.persona_descriptions?.[id];
    const profile = stored?.soraya_profile || {
        personality: stored?.description || '',
        past: '',
        age: '',
        interests: '',
    };
    $('#soraya-persona-fields .soraya-persona-field').each(function () {
        this.value = profile[this.dataset.field] || '';
    });
}

function onPersonaFieldInput() {
    const id = personas.user_avatar;
    if (!id) return;
    const profile = {};
    $('#soraya-persona-fields .soraya-persona-field').each(function () {
        profile[this.dataset.field] = String(this.value || '').trim();
    });
    const descriptions = ctx().powerUserSettings.persona_descriptions;
    if (!descriptions[id]) descriptions[id] = {};
    if (Object.values(profile).some(Boolean)) descriptions[id].soraya_profile = profile;
    else delete descriptions[id].soraya_profile;
    const text = composePersona(profile);
    const $description = $('#persona_description');
    if ($description.val() === text) return;
    personaWriteLock = true;
    $description.val(text).trigger('input');
    personaWriteLock = false;
}

function initPersonaFields() {
    const $description = $('#persona_description');
    if (!$description.length || $('#soraya-persona-fields').length) {
        loadPersonaFields();
        return;
    }
    $description.prev('h4').addClass('soraya-hide-persona-desc');
    $description.addClass('soraya-hide-persona-desc');
    $description.before(personaFieldsHtml());
    $(document).on('input', '#soraya-persona-fields .soraya-persona-field', onPersonaFieldInput);
    const { eventSource, eventTypes } = ctx();
    if (eventTypes.PERSONA_CHANGED) eventSource.on(eventTypes.PERSONA_CHANGED, () => setTimeout(loadPersonaFields, 0));
    loadPersonaFields();
}

function initCharacterAppearance() {
    $('#personality_div').after(appearanceSectionHtml());

    $(document).on('input', '#soraya_sd_appearance, #soraya_sd_negative', onAppearanceInput);
    const { eventSource, eventTypes } = ctx();

    // Save together with the normal character form save.
    $('#form_create').on('submit', () => {
        const positive = String($('#soraya_sd_appearance').val() || '');
        const negative = String($('#soraya_sd_negative').val() || '');
        if ($('#form_create').attr('actiontype') === 'createcharacter') {
            appearanceState.pendingCreate = true; // applied once the new character is selected
            appearanceState.createBuffer = {
                positive, negative,
                name: String($('#character_name_pole').val() || '').trim(),
            };
        } else {
            const chid = editorChid();
            if (chid !== null) {
                // Live settings are safe to set now; the card write waits for the
                // form save to finish (CHARACTER_EDITED), see above.
                const sd = sdSettings();
                const key = charKey(chid);
                if (key) {
                    if (positive.trim()) sd.character_prompts[key] = positive.trim(); else delete sd.character_prompts[key];
                    if (negative.trim()) sd.character_negative_prompts[key] = negative.trim(); else delete sd.character_negative_prompts[key];
                    ctx().saveSettingsDebounced();
                }
                appearanceState.pendingCardWrite = { chid, positive, negative };
            }
        }
    });

    // SillyTavern finished saving the character form -> safe to write the card field.
    if (eventTypes.CHARACTER_EDITED) {
        eventSource.on(eventTypes.CHARACTER_EDITED, () => {
            const job = appearanceState.pendingCardWrite;
            if (!job) return;
            appearanceState.pendingCardWrite = null;
            writeAppearanceToCard(job.chid, job.positive, job.negative);
        });
    }

    // Refresh fields whenever the editor is (re)populated.
    if (eventTypes.CHARACTER_EDITOR_OPENED) {
        eventSource.on(eventTypes.CHARACTER_EDITOR_OPENED, () => setTimeout(refreshAppearanceFields, 50));
    }
    $(document).on('click', '#rm_button_create', () => setTimeout(refreshAppearanceFields, 150));
    // Fallback for editors opened without the event (attribute flips when the form is populated).
    const form = document.getElementById('form_create');
    if (form) new MutationObserver(() => setTimeout(refreshAppearanceFields, 20)).observe(form, { attributes: true, attributeFilter: ['actiontype'] });

    // After creating a new character ST selects it -> write the appearance onto it.
    if (eventTypes.CHAT_CHANGED) {
        eventSource.on(eventTypes.CHAT_CHANGED, () => {
            if (!appearanceState.pendingCreate) return;
            const c = ctx();
            if (c.characterId === undefined || c.characterId === null) return;
            // Only apply to the character that was just created (same name).
            const created = c.characters[c.characterId];
            if (created && appearanceState.createBuffer.name && created.name !== appearanceState.createBuffer.name) return;
            appearanceState.pendingCreate = false;
            const { positive, negative } = appearanceState.createBuffer;
            saveAppearance(c.characterId, positive, negative);
            appearanceState.createBuffer = { positive: '', negative: '', name: '' };
        });
    }
    if (!eventTypes.CHARACTER_EDITED) {
        // Fallback for older versions without the event: write shortly after submit.
        $('#form_create').on('submit', () => {
            const job = appearanceState.pendingCardWrite;
            if (job) setTimeout(() => {
                if (appearanceState.pendingCardWrite === job) {
                    appearanceState.pendingCardWrite = null;
                    writeAppearanceToCard(job.chid, job.positive, job.negative);
                }
            }, 3000);
        });
    }

    refreshAppearanceFields();
}

jQuery(() => {
    document.body.classList.add('ton-layout');
    detectDir();
    $('body').append(sidebarHtml()).append(exploreHtml()).append(charPanelHtml());
    $('#form_sheld').before(actionsHtml());
    applyPanelPref();
    initCharacterAppearance();
    initPersonaFields();
    new MutationObserver(scheduleDecorate).observe(document.getElementById('chat'), { childList: true, subtree: true });

    // Track open/closed state of the right nav drawer (#right-nav-panel .fillRight)
    // and mirror it on <body> as `ton-rightnav-open`, so CSS can shift the World
    // Info floating panel aside instead of overlapping it.
    const rightNavPanel = document.getElementById('right-nav-panel');
    if (rightNavPanel) {
        const syncRightNavOpen = () => {
            const open = rightNavPanel.classList.contains('openDrawer')
                && getComputedStyle(rightNavPanel).display !== 'none';
            document.body.classList.toggle('ton-rightnav-open', open);
        };
        new MutationObserver(syncRightNavOpen).observe(rightNavPanel, { attributes: true, attributeFilter: ['class', 'style'] });
        syncRightNavOpen();
    }

    bindEvents();
    state.pendingInit = true;
    setView('explore');
    renderProfile();
    ctx().eventSource.on(ctx().eventTypes.APP_READY, () => {
        state.pendingInit = false;
        setView('explore');
        renderProfile();
        initPersonaFields();
    });
});
