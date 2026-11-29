
let mouthImages = [];
let eyeImages = [];

let starLayer;
let grainLayer;

let words = [];

let startTime;
let seed;

// =====================================
// POSTER DIMENSIONS
// =====================================

const POSTER_WIDTH = 660;
const POSTER_HEIGHT = 1020;

const PRINT_SCALE = 5;

// =====================================
// FACE POSITION AND SIZE
// =====================================

const MOUTH_SIZE = 260;
const EYE_SIZE = 400;

const mouthX = POSTER_WIDTH / 2;
const mouthY = 600;

const eyeX = POSTER_WIDTH / 2;
const eyeY = 270;

const MOUTH_SPEED = 120;
const EYE_SPEED = 220;

// =====================================
// TYPOGRAPHY SETTINGS
// =====================================

const WORD_SPEED = 350;
const TYPEFACE = "Courier Prime";

const PADDING_X = 12;
const PADDING_Y = 5;
const BORDER_WEIGHT = 2;

// =====================================
// STAR OPACITY GRADIENT
// =====================================

const FACE_CENTER_X = POSTER_WIDTH / 2;
const FACE_CENTER_Y = 385;

const FACE_RADIUS_X = 220;
const FACE_RADIUS_Y = 245;

const FADE_START = 0.65;
const FADE_END = 1.5;

const GRADIENT_SOFTNESS = 1.4;

// =====================================
// COLOR PALETTE
// =====================================

const PINK = "#DDA0D5";
const BLACK = "#19191D";

// =====================================
// STAR SETTINGS
// =====================================

const STAR_SPACING = 43;

const MIN_STAR_SIZE = 7;
const MAX_STAR_SIZE = 27;

const HALFTONE_CHANCE = 0.45;

// =====================================
// LOAD IMAGES
// =====================================

function preload() {

    for (let i = 1; i <= 11; i++) {
        mouthImages.push(
            loadImage(`images/Mouth${i}.png`)
        );
    }

    for (let i = 1; i <= 6; i++) {
        eyeImages.push(
            loadImage(`images/eye${i}.png`)
        );
    }
}

// =====================================
// SETUP
// =====================================

function setup() {

    pixelDensity(PRINT_SCALE);

    createCanvas(
        POSTER_WIDTH,
        POSTER_HEIGHT
    );

    imageMode(CENTER);

    textFont(TYPEFACE);
    textStyle(BOLD);
    textAlign(CENTER, CENTER);

    starLayer = createGraphics(
        POSTER_WIDTH,
        POSTER_HEIGHT
    );

    grainLayer = createGraphics(
        POSTER_WIDTH,
        POSTER_HEIGHT
    );

    starLayer.pixelDensity(PRINT_SCALE);
    grainLayer.pixelDensity(PRINT_SCALE);

    seed = floor(random(100000));

    generateStars();
    generateGrain();
    generateTypography();

    startTime = millis();
}

// =====================================
// DRAW ANIMATION
// =====================================

function draw() {

    background(PINK);

    let elapsed = millis() - startTime;

    let mouthDuration =
        mouthImages.length * MOUTH_SPEED;

    let eyeDuration =
        eyeImages.length * EYE_SPEED;

    let backgroundStart =
        mouthDuration + eyeDuration;

    let typographyStart = mouthDuration;

    let typographyEnd =
        typographyStart +
        words.length * WORD_SPEED;

    // =================================
    // REVEAL STAR BACKGROUND
    // =================================

    if (elapsed >= backgroundStart) {

        let opacity = map(
            elapsed - backgroundStart,
            0,
            800,
            0,
            255,
            true
        );

        push();

        tint(255, opacity);

        image(
            starLayer,
            width / 2,
            height / 2
        );

        pop();
    }

    // =================================
    // MOUTH STOP MOTION
    // =================================

    let mouthFrame = min(
        floor(elapsed / MOUTH_SPEED),
        mouthImages.length - 1
    );

    drawProportionalImage(
        mouthImages[mouthFrame],
        mouthX,
        mouthY,
        MOUTH_SIZE
    );

    // =================================
    // EYE STOP MOTION
    // =================================

    if (elapsed >= mouthDuration) {

        let eyeElapsed =
            elapsed - mouthDuration;

        let eyeFrame = min(
            floor(eyeElapsed / EYE_SPEED),
            eyeImages.length - 1
        );

        drawProportionalImage(
            eyeImages[eyeFrame],
            eyeX,
            eyeY,
            EYE_SIZE
        );
    }

    // =================================
    // REVEAL WORDS ONE AT A TIME
    // =================================

    if (elapsed >= typographyStart) {

        drawTypography(
            elapsed - typographyStart
        );
    }

    // =================================
    // PHOTOCOPY TEXTURE
    // =================================

    image(
        grainLayer,
        width / 2,
        height / 2
    );

    // FREEZE FINAL COMPOSITION

    if (
        elapsed >= max(
            backgroundStart + 800,
            typographyEnd
        )
    ) {

        noLoop();
    }
}

// =====================================
// GENERATIVE TYPOGRAPHY
// =====================================

function generateTypography() {

    randomSeed(seed + 2000);

    words = [

        {
            word: "LET",
            x: 490,
            y: 445,
            size: 42,
            rotation: -0.25
        },

        {
            word: "YOUR",
            x: 505,
            y: 515,
            size: 48,
            rotation: -0.18
        },

        {
            word: "VOICE",
            x: 420,
            y: 625,
            size: 105,
            rotation: -0.15
        },

        {
            word: "BE",
            x: 230,
            y: 735,
            size: 55,
            rotation: 0.08
        },

        {
            word: "HEARD",
            x: 365,
            y: 830,
            size: 100,
            rotation: -0.12
        }

    ];

    // RANDOMIZE EACH WORD

    for (let word of words) {

        word.x += random(-20, 20);

        word.y += random(-15, 15);

        word.size *= random(0.9, 1.1);

        word.rotation += random(
            -0.08,
            0.08
        );
    }
}

// =====================================
// DRAW TYPOGRAPHY WITH HIGHLIGHTS
// =====================================

function drawTypography(elapsed) {

    for (let i = 0; i < words.length; i++) {

        let wordStart = i * WORD_SPEED;

        if (elapsed < wordStart) {
            continue;
        }

        let word = words[i];

        // POP-IN ANIMATION

        let progress = constrain(
            (elapsed - wordStart) / 150,
            0,
            1
        );

        let scaleAmount = lerp(
            0.75,
            1,
            progress
        );

        push();

        translate(word.x, word.y);

        rotate(word.rotation);

        scale(scaleAmount);

        textFont(TYPEFACE);
        textStyle(BOLD);
        textAlign(CENTER, CENTER);
        textSize(word.size);

        // MEASURE WORD DIMENSIONS

        let wordWidth = textWidth(word.word);

        let wordHeight = word.size;

        // ALTERNATE BLACK AND PINK

        let highlightColor =
            i % 2 === 0 ? BLACK : PINK;

        let textColor =
            i % 2 === 0 ? PINK : BLACK;

        // DRAW RECTANGULAR HIGHLIGHT

        rectMode(CENTER);

        fill(highlightColor);

        stroke(BLACK);
        strokeWeight(BORDER_WEIGHT);

        rect(
            0,
            0,
            wordWidth + PADDING_X * 2,
            wordHeight + PADDING_Y * 2
        );

        // DRAW TEXT ON TOP

        noStroke();

        fill(textColor);

        text(word.word, 0, 0);

        pop();
    }
}

// =====================================
// GENERATIVE STAR BACKGROUND
// =====================================

function generateStars() {

    randomSeed(seed);
    noiseSeed(seed);

    starLayer.clear();

    for (
        let y = -STAR_SPACING;
        y < height + STAR_SPACING;
        y += STAR_SPACING
    ) {

        for (
            let x = -STAR_SPACING;
            x < width + STAR_SPACING;
            x += STAR_SPACING
        ) {

            let starX = x + random(-15, 15);
            let starY = y + random(-15, 15);

            let density = noise(
                (x + STAR_SPACING) * 0.005,
                (y + STAR_SPACING) * 0.005
            );

            let radius = map(
                density,
                0,
                1,
                MIN_STAR_SIZE,
                MAX_STAR_SIZE
            );

            radius *= random(0.65, 1.4);

            // DISTANCE FROM FACE

            let faceDistance = sqrt(

                pow(
                    (starX - FACE_CENTER_X) /
                    FACE_RADIUS_X,
                    2
                ) +

                pow(
                    (starY - FACE_CENTER_Y) /
                    FACE_RADIUS_Y,
                    2
                )
            );

            // STAR TRANSPARENCY GRADIENT

            let fade = map(
                faceDistance,
                FADE_START,
                FADE_END,
                0,
                1,
                true
            );

            fade = pow(
                fade,
                GRADIENT_SOFTNESS
            );

            let starOpacity = fade * 255;

            if (starOpacity < 2) {
                continue;
            }

            if (random() < 0.07) {
                continue;
            }

            let rotation = random(-PI, PI);

            let isHalftone =
                random() < HALFTONE_CHANCE;

            drawStar(
                starX,
                starY,
                radius,
                rotation,
                isHalftone,
                starOpacity
            );
        }
    }
}

// =====================================
// IRREGULAR FIVE POINTED STARS
// =====================================

function drawStar(
    x,
    y,
    radius,
    rotation,
    isHalftone,
    opacity
) {

    starLayer.push();

    starLayer.translate(x, y);
    starLayer.rotate(rotation);

    let vertices = [];

    for (let i = 0; i < 10; i++) {

        let angle =
            -HALF_PI + i * PI / 5;

        angle += random(-0.06, 0.06);

        let r;

        if (i % 2 === 0) {

            r = radius * random(0.85, 1.15);

        } else {

            r = radius * random(0.35, 0.48);
        }

        vertices.push({

            x: cos(angle) * r,

            y: sin(angle) * r

        });
    }

    let inkColor = color(BLACK);

    inkColor.setAlpha(opacity);

    // SOLID STARS

    if (!isHalftone) {

        starLayer.noStroke();
        starLayer.fill(inkColor);

        starLayer.beginShape();

        for (let v of vertices) {

            starLayer.vertex(v.x, v.y);
        }

        starLayer.endShape(CLOSE);

        distressStar(
            vertices,
            radius,
            opacity
        );

    } else {

        drawHalftoneStar(
            vertices,
            radius,
            opacity
        );
    }

    starLayer.pop();
}

// =====================================
// HALFTONE STARS
// =====================================

function drawHalftoneStar(
    vertices,
    radius,
    opacity
) {

    starLayer.noStroke();

    let inkColor = color(BLACK);

    inkColor.setAlpha(opacity);

    starLayer.fill(inkColor);

    let spacing = random(2.2, 3.4);

    let dotSize = spacing * random(
        0.55,
        0.9
    );

    for (
        let y = -radius * 1.2;
        y <= radius * 1.2;
        y += spacing
    ) {

        for (
            let x = -radius * 1.2;
            x <= radius * 1.2;
            x += spacing
        ) {

            if (
                pointInsideStar(
                    x,
                    y,
                    vertices
                )
            ) {

                if (random() < 0.06) {
                    continue;
                }

                starLayer.circle(

                    x + random(-0.3, 0.3),

                    y + random(-0.3, 0.3),

                    dotSize * random(0.7, 1.2)

                );
            }
        }
    }
}

// =====================================
// DISTRESS SOLID STARS
// =====================================

function distressStar(
    vertices,
    radius,
    opacity
) {

    starLayer.noStroke();

    let distressColor = color(PINK);

    distressColor.setAlpha(opacity);

    starLayer.fill(distressColor);

    let amount = floor(radius * 2);

    for (let i = 0; i < amount; i++) {

        let x = random(-radius, radius);
        let y = random(-radius, radius);

        if (
            pointInsideStar(
                x,
                y,
                vertices
            )
        ) {

            starLayer.ellipse(

                x,

                y,

                random(0.3, 1.8),

                random(0.3, 1.2)

            );
        }
    }
}

// =====================================
// CHECK STAR BOUNDARIES
// =====================================

function pointInsideStar(
    x,
    y,
    vertices
) {

    let inside = false;

    for (
        let i = 0, j = vertices.length - 1;
        i < vertices.length;
        j = i++
    ) {

        let xi = vertices[i].x;
        let yi = vertices[i].y;

        let xj = vertices[j].x;
        let yj = vertices[j].y;

        let intersect =

            ((yi > y) !== (yj > y)) &&

            (
                x <
                (xj - xi) *
                (y - yi) /
                (yj - yi) +
                xi
            );

        if (intersect) {

            inside = !inside;
        }
    }

    return inside;
}

// =====================================
// PHOTOCOPY GRAIN
// =====================================

function generateGrain() {

    randomSeed(seed + 1000);

    grainLayer.clear();
    grainLayer.noStroke();

    for (let i = 0; i < 60000; i++) {

        let x = random(width);
        let y = random(height);

        if (random() < 0.55) {

            grainLayer.fill(
                25,
                25,
                29,
                random(8, 45)
            );

        } else {

            grainLayer.fill(
                221,
                160,
                213,
                random(10, 65)
            );
        }

        grainLayer.ellipse(

            x,

            y,

            random(0.3, 2.5),

            random(0.3, 1.8)

        );
    }
}

// =====================================
// PRESERVE IMAGE PROPORTIONS
// =====================================

function drawProportionalImage(
    img,
    x,
    y,
    w
) {

    if (!img || img.width === 0) {
        return;
    }

    let h = w * img.height / img.width;

    image(img, x, y, w, h);
}

// =====================================
// CLICK TO GENERATE NEW COMPOSITION
// =====================================

function mousePressed() {

    if (
        mouseX < 0 ||
        mouseX > width ||
        mouseY < 0 ||
        mouseY > height
    ) {

        return;
    }

    seed = (seed + 1) % 100000;

    generateStars();
    generateGrain();
    generateTypography();

    redraw();
}

// =====================================
// KEYBOARD INTERACTION
// =====================================

function keyPressed() {

    // R = RESTART ENTIRE ANIMATION

    if (key === "r" || key === "R") {

        startTime = millis();

        loop();
    }

    // S = EXPORT POSTER

    if (key === "s" || key === "S") {

        saveCanvas(
            `RiotGrrrlPoster_11x17_${seed}`,
            "png"
        );
    }
}
44