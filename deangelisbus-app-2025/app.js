// URL backend
const API = "https://script.google.com/macros/s/AKfycbwWmAcmOwFTUdIkBJAISrBp0_1NWpEh-xVo7HhNlKU4if2N8Lpd4bCNWX9kLa5hiF8E/exec";

let AUTISTA_LOGGATO = null;

// Toast
function toast(msg){
    const t = document.getElementById("toast");
    t.innerText = msg;
    t.style.display = "block";
    setTimeout(()=> t.style.display="none", 3000);
}

// ==============================
// LOGIN
// ==============================
async function loadAutisti(){
    try{
        let r = await fetch(API + "?action=getAutisti");
        let js = await r.json();
        let sel = document.getElementById("loginAutista");
        sel.innerHTML = "";
        js.data.forEach(a=>{
            let o = document.createElement("option");
            o.value = a;
            o.innerText = a;
            sel.appendChild(o);
        });
    } catch(err){
        toast("Errore caricamento autisti");
    }
}

async function login(){
    let nome = document.getElementById("loginAutista").value;
    let pin = document.getElementById("loginPin").value;

    if(!pin){ toast("Inserisci il PIN"); return; }

    let url = API + `?action=login&nome=${encodeURIComponent(nome)}&pin=${pin}`;

    let r = await fetch(url);
    let js = await r.json();

    if(js.status === "OK"){
        AUTISTA_LOGGATO = nome;
        document.getElementById("loginBox").classList.add("hidden");
        document.getElementById("presenzaBox").classList.remove("hidden");
        caricaTurni();
        toast("Accesso riuscito");
    } else {
        toast("PIN errato");
    }
}

function logout(){
    AUTISTA_LOGGATO = null;
    document.getElementById("presenzaBox").classList.add("hidden");
    document.getElementById("storicoBox").classList.add("hidden");
    document.getElementById("loginBox").classList.remove("hidden");
}

// ==============================
// TURNI
// ==============================
async function caricaTurni(){
    let r = await fetch(API + "?action=getTurni");
    let js = await r.json();

    let sel = document.getElementById("descrizione");
    sel.innerHTML = "";

    js.data.forEach(t=>{
        let o = document.createElement("option");
        o.textContent = t;
        sel.appendChild(o);
    });
}

// ==============================
// SALVATAGGIO PRESENZA
// ==============================
async function salvaPresenza(){
    if(!AUTISTA_LOGGATO){
        toast("Non sei loggato");
        return;
    }

    let d = document.getElementById("data").value;
    let t = document.getElementById("tipo").value;
    let desc = document.getElementById("descrizione").value;
    let oi = document.getElementById("oraInizio").value;
    let of = document.getElementById("oraFine").value;

    let url = API + 
        `?action=salvaPresenza&autista=${encodeURIComponent(AUTISTA_LOGGATO)}&data=${d}&tipo=${t}&descrizione=${encodeURIComponent(desc)}&oraInizio=${oi}&oraFine=${of}`;

    let r = await fetch(url);
    let js = await r.json();

    if(js.status === "OK"){
        toast("Presenza salvata");
        document.getElementById("data").value = "";
        document.getElementById("oraInizio").value = "";
        document.getElementById("oraFine").value = "";
    }
}

// ==============================
// STORICO
// ==============================
async function caricaStorico(){
    let r = await fetch(API + `?action=getStorico&autista=${encodeURIComponent(AUTISTA_LOGGATO)}`);
    let js = await r.json();

    let box = document.getElementById("storicoLista");
    box.innerHTML = "";

    js.data.forEach(r=>{
        let div = document.createElement("div");
        div.className = "storico-item";

        div.innerHTML = `
            <b>${r[2]}</b> - ${r[3]}<br>
            ${r[4]}<br>
            ${r[5]} → ${r[6]}<br><br>
            <button class="delete-btn" onclick="deletePresenza('${r[0]}')">
                Elimina
            </button>
        `;

        box.appendChild(div);
    });

    document.getElementById("presenzaBox").classList.add("hidden");
    document.getElementById("storicoBox").classList.remove("hidden");
}

function backToPresenze(){
    document.getElementById("storicoBox").classList.add("hidden");
    document.getElementById("presenzaBox").classList.remove("hidden");
}

// ==============================
// DELETE PRESENZA
// ==============================
async function deletePresenza(timestamp){
    let r = await fetch(API + `?action=deletePresenza&timestamp=${timestamp}`);
    let js = await r.json();

    if(js.status === "OK"){
        toast("Presenza eliminata");
        caricaStorico();
    }
}

// AUTO LOAD AUTISTI
loadAutisti();
