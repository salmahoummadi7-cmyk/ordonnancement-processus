// Ajouter un nouveau processus
function ajouterProcessus() {
  let container = document.getElementById("processus-container");
  let div = document.createElement("div");
  div.className = "processus";
  div.innerHTML = `
    <input type="text" placeholder="Nom" class="nom">
    <input type="number" placeholder="CPU" class="cpu">
    <input type="number" placeholder="Arrivée" class="arrivee">
    <input type="number" placeholder="Priorité" class="priorite">
  `;
  container.appendChild(div);
}

// Récupérer les processus saisis
function getProcessus() {
  let container = document.getElementById("processus-container");
  let processus = [];
  container.querySelectorAll(".processus").forEach((div, i) => {
    let nom = div.querySelector(".nom").value || `P${i+1}`;
    let cpu = Number(div.querySelector(".cpu").value);
    let arrivee = Number(div.querySelector(".arrivee").value);
    let priorite = Number(div.querySelector(".priorite").value);
    if (!isNaN(cpu)) {
      processus.push({nom, cpu, arrivee, priorite, temps_attente: 0, temps_sejour: 0, remaining: cpu});
    }
  });
  return processus;
}

// FCFS
function fcfs(processus) {
  processus.sort((a, b) => a.arrivee - b.arrivee);
  let time = 0;
  let gantt = [];
  for (let p of processus) {
    let debut = Math.max(time, p.arrivee);
    let fin = debut + p.cpu;
    p.temps_attente = debut - p.arrivee;
    p.temps_sejour = fin - p.arrivee;
    gantt.push({nom: p.nom, debut, fin});
    time = fin;
  }
  return gantt;
}

// SJF non préemptif
function sjf(processus) {
  let time = 0;
  let gantt = [];
  let copy = [...processus];
  while(copy.some(p => p.remaining > 0)) {
    let available = copy.filter(p => p.arrivee <= time && p.remaining > 0);
    if(available.length === 0) {
      time++;
      continue;
    }
    available.sort((a,b) => a.cpu - b.cpu);
    let p = available[0];
    let debut = time;
    let fin = debut + p.cpu;
    p.temps_attente = debut - p.arrivee;
    p.temps_sejour = fin - p.arrivee;
    gantt.push({nom: p.nom, debut, fin});
    p.remaining = 0;
    time = fin;
  }
  return gantt;
}

// Round Robin
function roundRobin(processus, quantum) {
  let time = 0;
  let gantt = [];
  let queue = [...processus];
  let remaining = queue.map(p => p.cpu);

  while(remaining.some(r => r > 0)) {
    for(let i=0; i<queue.length; i++) {
      if(remaining[i] > 0) {
        let start = Math.max(time, queue[i].arrivee);
        let t = Math.min(quantum, remaining[i]);
        let end = start + t;
        gantt.push({nom: queue[i].nom, debut: start, fin: end});
        remaining[i] -= t;
        queue[i].temps_sejour = end - queue[i].arrivee;
        queue[i].temps_attente = (queue[i].temps_attente || 0) + (start - (queue[i].temps_sejour || queue[i].arrivee));
        time = end;
      }
    }
  }
  return gantt;
}

// Priority non préemptif
function priority(processus) {
  let time = 0;
  let gantt = [];
  let copy = [...processus];
  while(copy.some(p => p.remaining > 0)) {
    let available = copy.filter(p => p.arrivee <= time && p.remaining > 0);
    if(available.length === 0) { time++; continue; }
    available.sort((a,b) => a.priorite - b.priorite);
    let p = available[0];
    let debut = time;
    let fin = debut + p.cpu;
    p.temps_attente = debut - p.arrivee;
    p.temps_sejour = fin - p.arrivee;
    gantt.push({nom: p.nom, debut, fin});
    p.remaining = 0;
    time = fin;
  }
  return gantt;
}

// Afficher le Gantt
function afficherGantt(gantt) {
  let cont = document.getElementById("gantt");
  cont.innerHTML = "";
  for(let b of gantt) {
    let bloc = document.createElement("div");
    bloc.className = "bloc";
    bloc.innerText = `${b.nom} (${b.debut}-${b.fin})`;
    cont.appendChild(bloc);
  }
}

// Exécuter
function executerOrdonnancement() {
  let algo = document.getElementById("algo").value;
  let preemptif = document.getElementById("preemptif").checked;
  let quantum = Number(document.getElementById("quantum").value);

  let processus = getProcessus();
  let gantt;

  if(algo === "FCFS") gantt = fcfs(processus);
  else if(algo === "SJF") gantt = sjf(processus);
  else if(algo === "RR") gantt = roundRobin(processus, quantum);
  else if(algo === "Priority") gantt = priority(processus);

  afficherGantt(gantt);

  let moyenneAttente = processus.reduce((acc,p)=>acc+p.temps_attente,0)/processus.length;
  let moyenneSejour = processus.reduce((acc,p)=>acc+p.temps_sejour,0)/processus.length;
  console.log("Temps d'attente moyen :", moyenneAttente);
  console.log("Temps de séjour moyen :", moyenneSejour);
}

