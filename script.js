// ===== Participant Data =====
// Edit this object to add/remove participants for each event
const participantsData = {
    tinkathon: [
        "C K Yeshas",
        "Aaftab",
        "Chaithanya",
        "Veeksha ck",
        "C K Yeshas",
        "Umme Khatoon N R ",
        "Khatijatul kubra ",
        "Sanobar",
        "Ganesh H",
        "Pragna G Shenoy ",
        "Nishanth sc",
        "Nilesh Kumar jha",
        "Hrushank A J",
        "Pramath G M",
        "Sudeep S"
    ],
    cssbattle: [
        "Pramath GM",
        "Hrushank AJ",
        "Aaftab",
        "Sudeep S",
        "Ayesha S",
        "Bhoomika K",
        "Ayesha Siddiqa",
        "Kaivalya Sudhir",
        "Kshema PM",
        "Kirthana NS",
        "Ganavi Javagal Ramesh",
        "Yashwanth Gowda",
        "VAIBHAVI CS",
        "UDAY SHANKAR DE",
        "Archana CR",
        "Sahana C P",
        "Shravani Pradeep Gowda",
        "Kishor Y",
        "Manasa Y K",
        "Megha G K",
        "Rohan H.G",
        "Shashikumar T.A",
        "Dishant Kumar HR",
        "Girish K B",
        "Santhosh TK",
        "Sujan km",
        "Shivakumar",
        "sangappa",
        "Prejwal",
        "prakash",
        "Nandini",
        "Ramya",
        "Lohith D ",
        "Rajesh LP",
        "Punith DS",
        "Bhuvan DP"
    ]
};

// Event display names
const eventNames = {
    tinkathon: "TINKATHON",
    cssbattle: "CSS BATTLE"
};

// ===== DOM Elements =====
const certificateForm = document.getElementById('certificateForm');
const participantNameInput = document.getElementById('participantName');
const eventSelect = document.getElementById('eventSelect');
const errorMessage = document.getElementById('errorMessage');
const errorText = errorMessage.querySelector('.error-text');
const certificateSection = document.getElementById('certificateSection');
const formCard = document.querySelector('.form-card');
const downloadBtn = document.getElementById('downloadBtn');
const backBtn = document.getElementById('backBtn');
const certificateCanvas = document.getElementById('certificateCanvas');

// Certificate template images (event-specific)
const certificateTemplates = {
    tinkathon: typeof CERTIFICATE_TINKATHON_BASE64 !== 'undefined' ? CERTIFICATE_TINKATHON_BASE64 : 'Sample Certificate Tinkathon.png',
    cssbattle: typeof CERTIFICATE_CSSBATTLE_BASE64 !== 'undefined' ? CERTIFICATE_CSSBATTLE_BASE64 : 'Sample Certificate CSS.png'
};

// Active certificate image
const certificateImage = new Image();
certificateImage.crossOrigin = 'anonymous';

// Function to load the correct template
function loadCertificateTemplate(event) {
    return new Promise((resolve, reject) => {
        certificateImage.onload = resolve;
        certificateImage.onerror = () => {
            console.error(`Failed to load certificate template for ${event}.`);
            reject(new Error('Template load failed'));
        };
        certificateImage.src = certificateTemplates[event];
    });
}

// ===== Helper Functions =====

// Normalize name for comparison (case-insensitive, trim spaces)
function normalizeName(name) {
    return name.trim().toLowerCase().replace(/\s+/g, ' ');
}

// Check if participant exists in the selected event
function isParticipant(name, event) {
    const participants = participantsData[event] || [];
    const normalizedInput = normalizeName(name);

    return participants.some(participant =>
        normalizeName(participant) === normalizedInput
    );
}

// Get the original name from participants list (for proper casing)
function getOriginalName(name, event) {
    const participants = participantsData[event] || [];
    const normalizedInput = normalizeName(name);

    const found = participants.find(participant =>
        normalizeName(participant) === normalizedInput
    );

    return found || name.trim();
}

// Show error message
function showError(message) {
    errorText.textContent = message;
    errorMessage.classList.remove('hidden');

    // Auto hide after 5 seconds
    setTimeout(() => {
        hideError();
    }, 5000);
}

// Hide error message
function hideError() {
    errorMessage.classList.add('hidden');
}

// Generate certificate with participant name
function generateCertificate(participantName) {
    return new Promise((resolve, reject) => {
        if (!certificateImage.complete) {
            certificateImage.onload = () => {
                drawCertificate(participantName);
                resolve();
            };
            certificateImage.onerror = reject;
        } else {
            drawCertificate(participantName);
            resolve();
        }
    });
}

// Draw the certificate on canvas
async function drawCertificate(participantName) {
    const ctx = certificateCanvas.getContext('2d');

    // Set canvas dimensions to match image
    certificateCanvas.width = certificateImage.naturalWidth;
    certificateCanvas.height = certificateImage.naturalHeight;

    // Draw the certificate template
    ctx.drawImage(certificateImage, 0, 0);

    // Wait for custom font to load
    await document.fonts.load(`bold 10px Anton`);

    // Position for the name - aligning to the horizontal black line area
    // Using left alignment so it "starts" from the line
    const nameX = certificateCanvas.width * 0.365;
    const nameY = certificateCanvas.height * 0.625;

    // --- CLEAR THE "NAME" PLACEHOLDER ---
    // We draw a rectangle over the old "NAME" text
    ctx.fillStyle = '#ffffff';
    const clearWidth = certificateCanvas.width * 0.35;
    const clearHeight = certificateCanvas.height * 0.08;
    // Clear from the start position
    ctx.fillRect(nameX, nameY - (clearHeight / 2), clearWidth, clearHeight);

    // --- DRAW NEW NAME ---
    // Configure text style
    const fontSize = Math.min(certificateCanvas.width * 0.07, 110);
    ctx.font = `${fontSize}px 'Anton', sans-serif`;
    ctx.fillStyle = '#ffd400';
    ctx.textAlign = 'left'; // Align to the left starting point
    ctx.textBaseline = 'middle';

    // Add text shadow
    ctx.shadowColor = 'rgba(0, 0, 0, 0.1)';
    ctx.shadowBlur = 4;
    ctx.shadowOffsetX = 2;
    ctx.shadowOffsetY = 2;

    // Draw the participant name
    ctx.fillText(participantName.toUpperCase(), nameX, nameY);

    // Reset shadow
    ctx.shadowColor = 'transparent';
}

// Download certificate as PDF
function downloadCertificate(participantName, eventName) {
    try {
        if (!window.jspdf) {
            alert('PDF library not loaded yet. Please wait a few seconds and try again.');
            return;
        }
        const { jsPDF } = window.jspdf;

        const isLandscape = certificateCanvas.width > certificateCanvas.height;
        const doc = new jsPDF({
            orientation: isLandscape ? 'landscape' : 'portrait',
            unit: 'px',
            format: [certificateCanvas.width, certificateCanvas.height]
        });

        const imgData = certificateCanvas.toDataURL('image/jpeg', 0.95);
        doc.addImage(imgData, 'JPEG', 0, 0, certificateCanvas.width, certificateCanvas.height);

        const fileName = `${participantName.replace(/\s+/g, '-').toLowerCase()}-certificate.pdf`;
        doc.save(fileName);
    } catch (error) {
        console.error('PDF Error:', error);
        alert('Failed to generate PDF. Error: ' + error.message);
    }
}

// ===== Event Handlers =====

// Form submission
certificateForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    hideError();

    const name = participantNameInput.value.trim();
    const event = eventSelect.value;

    // Validation
    if (!name) {
        showError('Please enter your name');
        return;
    }

    if (!event) {
        showError('Please select an event');
        return;
    }

    // Check if participant exists
    if (!isParticipant(name, event)) {
        showError(`Sorry, "${name}" is not registered for ${eventNames[event]}. Please check your name and try again.`);
        return;
    }

    // Get the original name (with proper casing)
    const originalName = getOriginalName(name, event);

    try {
        // Load correct template for the selected event
        await loadCertificateTemplate(event);

        // Generate certificate
        await generateCertificate(originalName);

        // Show certificate section, hide form
        formCard.classList.add('hidden');
        certificateSection.classList.remove('hidden');

        // Store data for download
        certificateSection.dataset.participantName = originalName;
        certificateSection.dataset.eventName = eventNames[event];

        // Scroll to certificate
        certificateSection.scrollIntoView({ behavior: 'smooth' });

    } catch (error) {
        showError('Failed to generate certificate. Please try again.');
        console.error('Certificate generation error:', error);
    }
});

// Download button
downloadBtn.addEventListener('click', () => {
    const participantName = certificateSection.dataset.participantName;
    const eventName = certificateSection.dataset.eventName;
    downloadCertificate(participantName, eventName);
});

// Back button
backBtn.addEventListener('click', () => {
    certificateSection.classList.add('hidden');
    formCard.classList.remove('hidden');
    certificateForm.reset();

    // Scroll to form
    formCard.scrollIntoView({ behavior: 'smooth' });
});

// Input validation feedback
participantNameInput.addEventListener('input', () => {
    hideError();
});

eventSelect.addEventListener('change', () => {
    hideError();
});

// Preload certificate image
certificateImage.onload = () => {
    console.log('Certificate template loaded successfully');
};

certificateImage.onerror = () => {
    console.error('Failed to load certificate template');
};
