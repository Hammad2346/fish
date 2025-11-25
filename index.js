let bodyParts = [];
const constraint = 40;
const maxAngleChange = Math.PI / 6;
const bodyWidth = [68, 81, 84, 83, 77, 64, 51, 38, 32, 19];
function setup() {
    createCanvas(1280, 589);

    for (let i = 0; i < bodyWidth.length; i++) {
        let bodyPart = new Bodypart(0, 0 ,bodyWidth[i]/2,0);
        bodyParts.push(bodyPart);
    }
}

class Bodypart {
    constructor(x, y,r,a) {
        this.x = x;
        this.y = y;
        this.r=r;
        this.a=a;
    };
}

function headFeatures(part) {
    let eyeOffset = part.r * 0.5;
    let pupilSize = 4; 
    let eyeSize = 12; 

    let eyes = {
        eyeOffset : part.r * 0.5,
        pupilSize : 4,
        eyeSize : 12,
        leftEye: {
            x: part.x + eyeOffset * cos(part.a + Math.PI - Math.PI / 6),
            y: part.y + eyeOffset * sin(part.a + Math.PI - Math.PI / 6)
        },
        rightEye: {
            x: part.x + eyeOffset * cos(part.a + Math.PI + Math.PI / 6),
            y: part.y + eyeOffset * sin(part.a + Math.PI + Math.PI / 6)
        }
    };

    // White outer eye
    fill(255);
    ellipse(eyes.leftEye.x, eyes.leftEye.y, eyes.eyeSize, eyes.eyeSize);
    ellipse(eyes.rightEye.x, eyes.rightEye.y, eyes.eyeSize, eyes.eyeSize);

    // Black pupil
    fill(0);
    ellipse(eyes.leftEye.x, eyes.leftEye.y, eyes.pupilSize, eyes.pupilSize);
    ellipse(eyes.rightEye.x, eyes.rightEye.y, eyes.pupilSize, eyes.pupilSize);
}


function joinPoints(parts) {
    let rightPoints = [];
    let leftPoints = [];

    for (let i = 0; i < parts.length; i++) {
        if (i > 0) {
            parts[i].a = atan2(parts[i].y - parts[i - 1].y, parts[i].x - parts[i - 1].x);
        }
        
        let right = {
            x: parts[i].x + parts[i].r * cos(parts[i].a - HALF_PI),
            y: parts[i].y + parts[i].r * sin(parts[i].a - HALF_PI)
        };
        let left = {
            x: parts[i].x + parts[i].r * cos(parts[i].a + HALF_PI),
            y: parts[i].y + parts[i].r * sin(parts[i].a + HALF_PI)
        };

        rightPoints.push(right);
        leftPoints.unshift(left); 
    }

    noStroke();
    fill(58, 124, 165);
    beginShape();
    for (let p of rightPoints) vertex(p.x, p.y);
    for (let p of leftPoints) vertex(p.x, p.y);
    endShape(CLOSE);




}


function distance(p1, p2) {
    return Math.sqrt((p1.x - p2.x) ** 2 + (p1.y - p2.y) ** 2);
}

function distanceConstraint(p1, p2, dConstraint) {
    let currentDistance = distance(p1, p2);
    if (currentDistance === 0) return;

    let scale = dConstraint / currentDistance;
    p2.x = p1.x + (p2.x - p1.x) * scale;
    p2.y = p1.y + (p2.y - p1.y) * scale;

}

function angleConstraint(p1, p2, p3) {
    let angle1 = atan2(p2.y - p1.y, p2.x - p1.x);
    let angle2 = atan2(p3.y - p2.y, p3.x - p2.x);
    let angleDiff = angle2 - angle1;

    if (angleDiff > Math.PI) angleDiff -= 2 * Math.PI;
    if (angleDiff < -Math.PI) angleDiff += 2 * Math.PI;

    if (Math.abs(angleDiff) > maxAngleChange) {
        let correctedAngle = angle1 + constrain(angleDiff, -maxAngleChange, maxAngleChange);
        p3.x = p2.x + cos(correctedAngle) * constraint;
        p3.y = p2.y + sin(correctedAngle) * constraint;
    }
}

function draw() {
    background(0);
    let angle = frameCount * 0.1;

    // bodyParts[0].x = 1280/2+100*Math.sin(angle);
    // bodyParts[0].y = 589/2+100*Math.cos(angle);
    bodyParts[0].x = mouseX;
    bodyParts[0].y = mouseY;
    bodyParts[0].a = atan2(bodyParts[1].y - bodyParts[0].y, bodyParts[1].x - bodyParts[0].x);

    for (let i = 1; i < bodyParts.length; i++) {
        distanceConstraint(bodyParts[i - 1], bodyParts[i], constraint);
    }

    for (let i = 1; i < bodyParts.length - 1; i++) {
        angleConstraint(bodyParts[i - 1], bodyParts[i], bodyParts[i + 1]);
    }
    for (let i = 0; i < bodyParts.length; i++) {
        fill(58, 124, 165);
        noStroke()

        ellipse(bodyParts[i].x, bodyParts[i].y, bodyParts[i].r*2, bodyParts[i].r*2);
    }

    joinPoints(bodyParts);

    fill(58, 124, 165);
    noStroke();
    ellipse(bodyParts[0].x, bodyParts[0].y, bodyParts[0].r * 2, bodyParts[0].r * 2);

    headFeatures(bodyParts[0]);
}

