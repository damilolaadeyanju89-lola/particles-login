const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');

canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

function getShapeCenter() {
    return {
        x: canvas.width * 0.28,
        y: canvas.height * 0.5
    };
}

class Particle {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.targetX = x;
        this.targetY = y;
        this.vx = 0;
        this.vy = 0;
        this.radius = 2;
        this.hasFormed = false;
        this.isDissolving = false;
        this.formTime = 0;
        this.baseX = 0;
        this.baseY = 0;
        this.originAngle = 0;
        this.originDistance = 0;
        this.pos3D = { x: 0, y: 0, z: 0 };
        this.model3D = null;
        this.isSpherePart = false;
        const blueHues = [200, 210, 220, 230, 240];
        const hue = blueHues[Math.floor(Math.random() * blueHues.length)];
        this.color = `hsl(${hue}, 100%, ${55 + Math.random() * 15}%)`;
    }

    update() {
        const dx = this.targetX - this.x;
        const dy = this.targetY - this.y;
        const distance = Math.sqrt(dx * dx + dy * dy);

        if (this.isDissolving) {
            if (distance < 2) {
                this.x = this.targetX;
                this.y = this.targetY;
                return;
            }

            const dissolveSpeed = 0.03;
            this.x += dx * dissolveSpeed;
            this.y += dy * dissolveSpeed;
            return;
        }

        if (distance < 1 && !this.hasFormed) {
            this.hasFormed = true;
            this.formTime = 0;
            this.baseX = this.x;
            this.baseY = this.y;
            this.vx = 0;
            this.vy = 0;
            this.x = this.targetX;
            this.y = this.targetY;
            
            const shapeCenter = getShapeCenter();
            const centerX = shapeCenter.x;
            const centerY = shapeCenter.y;
            const relX = this.x - centerX;
            const relY = this.y - centerY;
            
            if (currentShape === 'circle') {
                const distance3D = Math.sqrt(relX * relX + relY * relY);
                const theta = Math.atan2(relY, relX);
                const phi = (Math.random() - 0.5) * Math.PI;
                
                this.pos3D.x = distance3D * Math.cos(theta) * Math.cos(phi);
                this.pos3D.y = distance3D * Math.sin(phi);
                this.pos3D.z = distance3D * Math.sin(theta) * Math.cos(phi);
            } else if (currentShape === 'box') {
                if (this.model3D) {
                    this.pos3D.x = this.model3D.x;
                    this.pos3D.y = this.model3D.y;
                    this.pos3D.z = this.model3D.z;
                } else {
                    this.pos3D.x = relX;
                    this.pos3D.y = relY;
                    this.pos3D.z = 0;
                }
            }
            
            return;
        }

        if (this.hasFormed) {
            this.formTime += 0.04;
            
            if (currentShape === 'circle' || currentShape === 'box') {
                const shapeCenter = getShapeCenter();
                const centerX = shapeCenter.x;
                const centerY = shapeCenter.y;
                
                const rotFactor = currentShape === 'box' ? 2.8 : currentShape === 'circle' ? 4.5 : 2.6;
                const rotX = this.formTime * 0.015 * rotFactor;
                const rotY = this.formTime * 0.02 * rotFactor;
                const rotZ = this.formTime * 0.012 * rotFactor;
                let x = this.pos3D.x;
                let y = this.pos3D.y;
                let z = this.pos3D.z;
                
                let y1 = y * Math.cos(rotX) - z * Math.sin(rotX);
                let z1 = y * Math.sin(rotX) + z * Math.cos(rotX);
                
                let x2 = x * Math.cos(rotY) + z1 * Math.sin(rotY);
                let z2 = -x * Math.sin(rotY) + z1 * Math.cos(rotY);
                
                let x3 = x2 * Math.cos(rotZ) - y1 * Math.sin(rotZ);
                let y3 = x2 * Math.sin(rotZ) + y1 * Math.cos(rotZ);
                this.x = centerX + x3;
                this.y = centerY + y3;
            } else if (currentShape === 'car') {
                this.x = this.baseX;
                this.y = this.baseY;
            } else {
                const orbitX = Math.sin(this.formTime * 0.5) * 50;
                const orbitY = Math.cos(this.formTime * 0.3) * 50;
                const drift = Math.sin(this.formTime * 0.15) * 30;
                
                this.x = this.baseX + orbitX;
                this.y = this.baseY + orbitY + drift;
            }
            return;
        }

        const speed = currentShape === 'car' ? 0.06 : currentShape === 'circle' ? 0.07 : 0.028;
        this.x += dx * speed;
        this.y += dy * speed;
    }

    draw() {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.fillStyle = this.color;
        ctx.fill();
        
        ctx.strokeStyle = `hsla(210, 100%, 70%, 0.5)`;
        ctx.lineWidth = 1;
        ctx.stroke();
    }
}

const shapes = {
    circle: function(centerX, centerY, radius, count) {
        const positions = [];
        for (let i = 0; i < count; i++) {
            const phi = Math.acos(-1 + (2 * i) / count);
            const theta = Math.sqrt(count * Math.PI) * phi;
            
            const x = centerX + radius * Math.sin(phi) * Math.cos(theta);
            const y = centerY + radius * Math.sin(phi) * Math.sin(theta);
            
            positions.push({ x, y });
        }
        return positions;
    },

    box: function(centerX, centerY, scale, count) {
        const positions = [];
        const cubeSide = 170 * scale;
        const half = cubeSide / 2;

        for (let i = 0; i < count; i++) {
            let x3 = 0;
            let y3 = 0;
            let z3 = 0;
            const face = Math.floor(Math.random() * 6);

            if (face === 0) {
                x3 = -half;
                y3 = (Math.random() - 0.5) * cubeSide;
                z3 = (Math.random() - 0.5) * cubeSide;
            } else if (face === 1) {
                x3 = half;
                y3 = (Math.random() - 0.5) * cubeSide;
                z3 = (Math.random() - 0.5) * cubeSide;
            } else if (face === 2) {
                y3 = -half;
                x3 = (Math.random() - 0.5) * cubeSide;
                z3 = (Math.random() - 0.5) * cubeSide;
            } else if (face === 3) {
                y3 = half;
                x3 = (Math.random() - 0.5) * cubeSide;
                z3 = (Math.random() - 0.5) * cubeSide;
            } else if (face === 4) {
                z3 = -half;
                x3 = (Math.random() - 0.5) * cubeSide;
                y3 = (Math.random() - 0.5) * cubeSide;
            } else {
                z3 = half;
                x3 = (Math.random() - 0.5) * cubeSide;
                y3 = (Math.random() - 0.5) * cubeSide;
            }

            const projection = 0.65;
            const x = centerX + x3 + z3 * projection;
            const y = centerY + y3 - z3 * projection;
            positions.push({ x, y, x3d: x3, y3d: y3, z3d: z3 });
        }
        
        return positions;
    },

    car: function(centerX, centerY, scale, count) {
        const positions = [];
        
        const carLength = 200 * scale;
        const carWidth = 80 * scale;
        const carHeight = 60 * scale;
        const wheelRadius = 20 * scale;
        
        const bodyCount = Math.floor(count * 0.5);
        for (let i = 0; i < bodyCount; i++) {
            const x = centerX - carLength / 2 + Math.random() * carLength;
            const y = centerY - carHeight / 2 + Math.random() * (carHeight * 0.7);
            positions.push({ x, y });
        }
        
        const roofCount = Math.floor(count * 0.15);
        for (let i = 0; i < roofCount; i++) {
            const x = centerX - carLength / 3 + Math.random() * (carLength * 0.6);
            const y = centerY - carHeight / 2 - Math.random() * (carHeight * 0.4);
            positions.push({ x, y });
        }
        
        const bumpCount = Math.floor(count * 0.05);
        for (let i = 0; i < bumpCount; i++) {
            const x = centerX - carLength / 2 + Math.random() * 30 * scale;
            const y = centerY + carHeight / 2 - Math.random() * 15 * scale;
            positions.push({ x, y });
        }
        
        const lightCount = Math.floor(count * 0.05);
        for (let i = 0; i < lightCount; i++) {
            const x = centerX - carLength / 2 + Math.random() * 40 * scale;
            const y = centerY - 15 * scale + Math.random() * 20 * scale;
            positions.push({ x, y });
        }
        
        const wheel1Count = Math.floor(count * 0.1);
        for (let i = 0; i < wheel1Count; i++) {
            const angle = (i / wheel1Count) * Math.PI * 2;
            const x = centerX - carLength / 3 + Math.cos(angle) * wheelRadius;
            const y = centerY + carHeight / 2 + Math.sin(angle) * wheelRadius;
            positions.push({ x, y });
        }
        
        const wheel2Count = Math.floor(count * 0.1);
        for (let i = 0; i < wheel2Count; i++) {
            const angle = (i / wheel2Count) * Math.PI * 2;
            const x = centerX + carLength / 3 + Math.cos(angle) * wheelRadius;
            const y = centerY + carHeight / 2 + Math.sin(angle) * wheelRadius;
            positions.push({ x, y });
        }
        
        return positions;
    }
};

let particles = [];
let currentShape = 'circle';
let currentShapeStartedAt = Date.now();

function initializeParticles(shape) {
    const particleCount = 600;
    const shapeCenter = getShapeCenter();
    const centerX = shapeCenter.x;
    const centerY = shapeCenter.y;
    
    let positions = [];
    if (shape === 'circle') {
        positions = shapes.circle(centerX, centerY, 250, particleCount);
    } else if (shape === 'car') {
        positions = shapes.car(centerX, centerY, 3, particleCount);
    } else if (shape === 'box') {
        positions = shapes.box(centerX, centerY, 1.8, particleCount);
    }
    
    particles = [];
    for (let i = 0; i < particleCount; i++) {
        let startX, startY;
        const edge = Math.floor(Math.random() * 4);
        
        switch(edge) {
            case 0:
                startX = Math.random() * canvas.width;
                startY = -50;
                break;
            case 1:
                startX = Math.random() * canvas.width;
                startY = canvas.height + 50;
                break;
            case 2:
                startX = -50;
                startY = Math.random() * canvas.height;
                break;
            case 3:
                startX = canvas.width + 50;
                startY = Math.random() * canvas.height;
                break;
        }
        
        const p = new Particle(startX, startY);
        
        if (i < positions.length) {
            p.targetX = positions[i].x;
            p.targetY = positions[i].y;
            if (shape === 'box' && positions[i].x3d !== undefined) {
                p.model3D = {
                    x: positions[i].x3d,
                    y: positions[i].y3d,
                    z: positions[i].z3d
                };
            }
        } else {
            p.targetX = positions[positions.length - 1].x;
            p.targetY = positions[positions.length - 1].y;
        }
        
        particles.push(p);
    }
    
    currentShape = shape;
    currentShapeStartedAt = Date.now();
}

function animate() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    particles.forEach(particle => {
        particle.update();
        particle.draw();
    });
    
    requestAnimationFrame(animate);
}

const shapeSequence = ['circle', 'car', 'box'];
let shapeIndex = 0;
let sequenceTimer = null;
const displayDuration = 7000;
const dissolveDuration = 350;
const totalDurationByShape = {
    circle: 5000,
    car: 2000,
    box: 9000
};

function isCurrentShapeFullyFormed() {
    if (!particles.length) {
        return false;
    }

    for (let i = 0; i < particles.length; i++) {
        if (!particles[i].hasFormed || particles[i].isDissolving) {
            return false;
        }
    }

    return true;
}

function dissolveCurrentShape() {
    for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.isDissolving = true;
        p.hasFormed = false;
        p.formTime = 0;

        const edge = Math.floor(Math.random() * 4);
        if (edge === 0) {
            p.targetX = Math.random() * canvas.width;
            p.targetY = 20 + Math.random() * 80;
        } else if (edge === 1) {
            p.targetX = Math.random() * canvas.width;
            p.targetY = canvas.height - 20 - Math.random() * 80;
        } else if (edge === 2) {
            p.targetX = 20 + Math.random() * 80;
            p.targetY = Math.random() * canvas.height;
        } else {
            p.targetX = canvas.width - 20 - Math.random() * 80;
            p.targetY = Math.random() * canvas.height;
        }
    }
}

function scheduleNextTransition() {
    if (sequenceTimer) {
        clearTimeout(sequenceTimer);
    }

    const waitForFullFormThenDissolve = () => {
        if (!isCurrentShapeFullyFormed()) {
            sequenceTimer = setTimeout(waitForFullFormThenDissolve, 100);
            return;
        }

        const shapeTotalDuration = totalDurationByShape[currentShape] || displayDuration;
        const elapsed = Date.now() - currentShapeStartedAt;
        const holdDuration = Math.max(0, shapeTotalDuration - elapsed - dissolveDuration);

        sequenceTimer = setTimeout(() => {
            dissolveCurrentShape();

            sequenceTimer = setTimeout(() => {
                shapeIndex = (shapeIndex + 1) % shapeSequence.length;
                initializeParticles(shapeSequence[shapeIndex]);
                scheduleNextTransition();
            }, dissolveDuration);
        }, holdDuration);
    };

    waitForFullFormThenDissolve();
}

window.addEventListener('resize', () => {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    initializeParticles(currentShape);
    scheduleNextTransition();
});

initializeParticles(shapeSequence[shapeIndex]);
scheduleNextTransition();
animate();
