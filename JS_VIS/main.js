const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');
const detailsPanel = document.getElementById('details-panel');
const closeBtn = document.getElementById('close-btn');

let width, height;

const data = [
  { id: 1, title: 'Agentic AI Utility', category: 'tech', desc: 'AI shifts from experimental hype to foundational enterprise utility and multi-agent systems.', size: 25 },
  { id: 2, title: 'Spatial Computing AR', category: 'tech', desc: 'New lightweight, everyday wearable AR glasses gain massive consumer momentum.', size: 20 },
  { id: 3, title: 'Autonomous Taxis', category: 'tech', desc: 'Robotaxis expand beyond restricted test zones into regular traffic in major cities.', size: 18 },
  { id: 4, title: '6G & Satellite Net', category: 'tech', desc: 'Next-gen satellite tech deployment aims to bridge the global digital divide.', size: 15 },
  { id: 5, title: 'Market Resilience', category: 'finance', desc: 'Major indices reach record highs as fears ease regarding critical shipping routes.', size: 30 },
  { id: 6, title: 'Fed Rates Hold', category: 'finance', desc: 'Federal Reserve maintains 3.5%-3.75% interest rates amid persistent inflation.', size: 25 },
  { id: 7, title: 'Consumer Debt > $1.3T', category: 'finance', desc: 'Revolving consumer credit reaches record levels with high APRs pressuring households.', size: 22 },
  { id: 8, title: 'Energy Volatility', category: 'finance', desc: 'Oil prices see sharp fluctuations due to shifting geopolitical risks.', size: 18 },
  { id: 9, title: 'Middle East Conflict', category: 'geo', desc: 'Geopolitical fragmentation and conflict present downside risks to global economic growth.', size: 35 },
  { id: 10, title: 'AI Transparency Laws', category: 'geo', desc: 'Legislators enact strict laws mandating AI content watermarking to combat deepfakes.', size: 20 },
  { id: 11, title: 'Digital Sovereignty', category: 'geo', desc: 'Governance and trust emerge as top strategic priorities for national security.', size: 28 },
];

const colors = {
  tech: '#00f0ff',
  finance: '#10b981',
  geo: '#ff3366'
};

class Node {
  constructor(data) {
    this.data = data;
    this.x = Math.random() * window.innerWidth;
    this.y = Math.random() * window.innerHeight;
    this.vx = (Math.random() - 0.5) * 2;
    this.vy = (Math.random() - 0.5) * 2;
    this.radius = data.size;
    this.color = colors[data.category];
    this.targetRadius = data.size;
  }

  update(mouse) {
    // Basic screen bounds bouncing
    if (this.x < this.radius || this.x > width - this.radius) this.vx *= -1;
    if (this.y < this.radius || this.y > height - this.radius) this.vy *= -1;

    // Apply slight attraction to center
    const dxCenter = width / 2 - this.x;
    const dyCenter = height / 2 - this.y;
    this.vx += dxCenter * 0.00005;
    this.vy += dyCenter * 0.00005;

    // Apply velocity limit
    const speed = Math.sqrt(this.vx * this.vx + this.vy * this.vy);
    if (speed > 1.5) {
      this.vx = (this.vx / speed) * 1.5;
      this.vy = (this.vy / speed) * 1.5;
    }

    this.x += this.vx;
    this.y += this.vy;

    // Mouse interaction (repel)
    if (mouse.x && mouse.y) {
      const dx = mouse.x - this.x;
      const dy = mouse.y - this.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < 150) {
        const force = (150 - dist) / 150;
        this.vx -= (dx / dist) * force * 0.5;
        this.vy -= (dy / dist) * force * 0.5;
      }
    }

    // Hover effect
    this.radius += (this.targetRadius - this.radius) * 0.1;
  }

  draw(ctx) {
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
    ctx.fillStyle = this.color;
    ctx.shadowBlur = 20;
    ctx.shadowColor = this.color;
    ctx.fill();
    ctx.closePath();
    
    // Draw pulsing ring
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.radius + 10 + Math.sin(Date.now() * 0.002) * 5, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(${hexToRgb(this.color)}, 0.3)`;
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.closePath();
    ctx.shadowBlur = 0; // reset
  }
}

function hexToRgb(hex) {
  const bigint = parseInt(hex.slice(1), 16);
  const r = (bigint >> 16) & 255;
  const g = (bigint >> 8) & 255;
  const b = bigint & 255;
  return `${r}, ${g}, ${b}`;
}

let nodes = [];
let mouse = { x: null, y: null };
let hoveredNode = null;

function init() {
  resize();
  nodes = data.map(d => new Node(d));
  window.addEventListener('resize', resize);
  
  canvas.addEventListener('mousemove', (e) => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
    
    // Check hover
    hoveredNode = null;
    let found = false;
    for(let i = nodes.length - 1; i >= 0; i--) {
      const node = nodes[i];
      const dx = mouse.x - node.x;
      const dy = mouse.y - node.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < node.radius + 15) {
        hoveredNode = node;
        node.targetRadius = node.data.size * 1.5;
        canvas.style.cursor = 'pointer';
        found = true;
        break; // Only hover one
      } else {
        node.targetRadius = node.data.size;
      }
    }
    if (!found) canvas.style.cursor = 'crosshair';
  });

  canvas.addEventListener('mouseout', () => {
    mouse.x = null;
    mouse.y = null;
    hoveredNode = null;
    nodes.forEach(n => n.targetRadius = n.data.size);
  });

  canvas.addEventListener('click', (e) => {
    const mx = e.clientX;
    const my = e.clientY;
    let clickedNode = null;
    for(let i = nodes.length - 1; i >= 0; i--) {
      const node = nodes[i];
      const dx = mx - node.x;
      const dy = my - node.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < node.radius + 20) {
        clickedNode = node;
        break;
      }
    }
    if (clickedNode) {
      showDetails(clickedNode.data);
    }
  });

  closeBtn.addEventListener('click', () => {
    detailsPanel.classList.add('hidden');
  });

  animate();
}

function resize() {
  width = window.innerWidth;
  height = window.innerHeight;
  canvas.width = width;
  canvas.height = height;
}

function showDetails(data) {
  document.getElementById('details-title').textContent = data.title;
  
  const catEl = document.getElementById('details-category');
  catEl.textContent = data.category;
  catEl.style.color = colors[data.category];
  
  document.getElementById('details-desc').textContent = data.desc;
  
  detailsPanel.classList.remove('hidden');
}

function animate() {
  ctx.fillStyle = 'rgba(5, 9, 20, 0.2)'; // trail effect
  ctx.fillRect(0, 0, width, height);

  // Apply node repulsion to each other
  for (let i = 0; i < nodes.length; i++) {
    for (let j = i + 1; j < nodes.length; j++) {
      const dx = nodes[j].x - nodes[i].x;
      const dy = nodes[j].y - nodes[i].y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      
      if (dist < 200) {
        // Draw connection lines
        ctx.beginPath();
        ctx.moveTo(nodes[i].x, nodes[i].y);
        ctx.lineTo(nodes[j].x, nodes[j].y);
        ctx.strokeStyle = `rgba(255, 255, 255, ${0.15 * (1 - dist / 200)})`;
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.closePath();
        
        // Repel slightly if too close
        if (dist < 100) {
          const force = (100 - dist) / 100;
          nodes[i].vx -= (dx / dist) * force * 0.05;
          nodes[i].vy -= (dy / dist) * force * 0.05;
          nodes[j].vx += (dx / dist) * force * 0.05;
          nodes[j].vy += (dy / dist) * force * 0.05;
        }
      }
    }
  }

  nodes.forEach(node => {
    node.update(mouse);
    node.draw(ctx);
  });
  
  // Draw hovered node title near it
  if (hoveredNode) {
    ctx.font = "600 14px Inter";
    ctx.fillStyle = "#ffffff";
    ctx.shadowBlur = 10;
    ctx.shadowColor = "#000000";
    ctx.fillText(hoveredNode.data.title, hoveredNode.x + hoveredNode.radius + 15, hoveredNode.y + 5);
    ctx.shadowBlur = 0;
  }

  requestAnimationFrame(animate);
}

init();
