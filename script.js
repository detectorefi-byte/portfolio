// --- 1. CLOCK DISPLAY HUD ---
function updateClock() {
    const clockElement = document.getElementById('clock-display');
    if (!clockElement) return;
    const now = new Date();
    const timeString = now.toISOString().replace('T', ' ').substring(0, 19) + ' UTC';
    clockElement.textContent = timeString;
}
setInterval(updateClock, 1000);
updateClock();

// --- 2. HEX DUMP MATRIX CANVAS BACKGROUND ---
const canvas = document.getElementById('hex-canvas');
const ctx = canvas.getContext('2d');

let width = canvas.width = window.innerWidth;
let height = canvas.height = window.innerHeight;

window.addEventListener('resize', () => {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
});

// Hexadecimal character set + simulated ascii dump
const hexChars = "0123456789ABCDEF";
const fontSize = 14;
const columns = Math.floor(width / (fontSize * 8)); // columns based on grouping size

// Active tracks for vertical scroll drops
const drops = [];
for (let i = 0; i < columns; i++) {
    drops[i] = Math.random() * -100; // staggered starts
}

function drawHexMatrix() {
    // Semi-transparent black clear for trail effect
    ctx.fillStyle = 'rgba(5, 5, 8, 0.08)';
    ctx.fillRect(0, 0, width, height);

    ctx.font = fontSize + 'px "Fira Code", monospace';

    for (let i = 0; i < drops.length; i++) {
        // Construct a mock hex line segment: "0x0A2B: 4F 9C"
        const offset = "0x" + (Math.floor(drops[i] * 16) + 4096).toString(16).toUpperCase().padStart(4, '0');
        const byte1 = hexChars[Math.floor(Math.random() * 16)] + hexChars[Math.floor(Math.random() * 16)];
        const byte2 = hexChars[Math.floor(Math.random() * 16)] + hexChars[Math.floor(Math.random() * 16)];
        const text = `${offset}:${byte1}${byte2}`;

        // Color gradient based on drop head position
        ctx.fillStyle = 'rgba(0, 255, 102, 0.25)'; // standard dim green for trail

        // Print coordinates
        const x = i * fontSize * 9;
        const y = drops[i] * fontSize;

        ctx.fillText(text, x, y);

        // Reset drops when offscreen
        if (y > height && Math.random() > 0.975) {
            drops[i] = 0;
        }

        drops[i] += 0.8;
    }
}
setInterval(drawHexMatrix, 40);

// --- 3. FORENSIC SHELL TERMINAL EMULATOR ---
const terminalOutput = document.getElementById('terminal-output');
const terminalInput = document.getElementById('terminal-input');
let isScanRunning = false;

// Command parser routing
terminalInput.addEventListener('keydown', function(event) {
    if (event.key === 'Enter') {
        const inputVal = this.value.trim();
        this.value = '';
        
        if (inputVal === '') return;
        
        // Print the prompt line entered
        printLine(`analyst@DFIR-WS:~$ ${inputVal}`, 'terminal-prompt-echo');
        
        // Block interaction if a scan is already running
        if (isScanRunning) {
            printLine('[-] ERROR: Busy. Analysis scanning in progress...', 'text-glow-orange');
            scrollToBottom();
            return;
        }

        processCommand(inputVal);
    }
});

// Auto-focus terminal input on panel click
document.querySelector('.console-box').addEventListener('click', () => {
    terminalInput.focus();
});

function printLine(text, className = '') {
    const line = document.createElement('div');
    line.className = `term-line ${className}`;
    line.textContent = text;
    terminalOutput.appendChild(line);
    scrollToBottom();
}

function scrollToBottom() {
    terminalOutput.scrollTop = terminalOutput.scrollHeight;
}

// Commands listing
const forensicCommands = {
    'help': 'Display active threat hunting / forensic utility commands.',
    'clear': 'Clear screen logs.',
    'whoami': 'Print forensic analyst agent dossiers.',
    'toolkit': 'Print loaded forensic skills matrix.',
    'evidence': 'List directories in active evidence locker (portfolio).',
    'analyze': 'Scan case files for indicators of compromise. Usage: analyze [case_id]',
    'decrypt': 'Simulate brute-force file decryption pipeline.',
    'sysinfo': 'Dump physical host forensic workstation attributes.'
};

function processCommand(rawInput) {
    const parts = rawInput.split(' ');
    const cmd = parts[0].toLowerCase();
    const args = parts.slice(1);

    switch(cmd) {
        case 'help':
            printLine('=== TACTICAL WORKSTATION SHELL v1.0.4 - HELP PROTOCOL ===');
            for (const [command, desc] of Object.entries(forensicCommands)) {
                printLine(`  ${command.padEnd(12)} - ${desc}`);
            }
            printLine('=========================================================');
            break;

        case 'clear':
            terminalOutput.innerHTML = '';
            break;

        case 'whoami':
        case 'about':
            printLine('=================== INVESTIGATOR DOSSIER ===================');
            printLine('DESIGNATION: Cyber Forensics & Incident Response Specialist');
            printLine('AGENT ID   : DFIR-AGENT-0x50');
            printLine('MISSION    : Parse raw volatile systems, perform log correlative metrics,');
            printLine('             decompile hostile malware payloads, restore server integrity.');
            printLine('STATUS     : Deployment active on host security operations nodes.');
            printLine('===========================================================');
            break;

        case 'toolkit':
        case 'skills':
            printLine('================ LOADED KERNEL SKILLS ================');
            printLine('  Memory Analysis (Volatility)  : █▓▓▓▓▓▓▓▓▓▓▓▓▓▓▒  92%');
            printLine('  Network PCAP Traffic Audit    : █▓▓▓▓▓▓▓▓▓▓▓▓▒▒▒  88%');
            printLine('  Malware Disassembly / Revers  : █▓▓▓▓▓▓▓▓▓▓▒▒▒▒▒  80%');
            printLine('  Incident Containment Metrics  : █▓▓▓▓▓▓▓▓▓▓▓▓▓▒▒  90%');
            printLine('  Scripting Automation (Python) : █▓▓▓▓▓▓▓▓▓▓▓▒▒▒▒  85%');
            printLine('======================================================');
            break;

        case 'evidence':
        case 'cases':
            printLine('=== EVIDENCE LOCKER DIRECTORY SECTORS ===');
            printLine('  [DIR] 0492-shadowkey     - Ransomware Behavioral Dump');
            printLine('  [DIR] 0713-beacon        - Network Lateral PCAPs');
            printLine('  [DIR] 0884-carver        - Virtual Memory Rebuild Toolkit');
            printLine('Use command "analyze [case_id]" to inspect a sector.');
            break;

        case 'analyze':
            if (args.length === 0) {
                printLine('[-] ERROR: Usage: analyze [shadowkey | beacon | carver]');
            } else {
                const targetCase = args[0].toLowerCase();
                runForensicAnalysis(targetCase);
            }
            break;

        case 'decrypt':
            runDecryptionSequence();
            break;

        case 'sysinfo':
            printLine('================ SYSTEM HOST ATTRIBUTES ================');
            printLine('WS HOSTNAME : ANALYST-FORENSIC-WORKSTATION');
            printLine('OS INSTANCE : ArchLinux-DFIR-Kernel-v6.9.1');
            printLine('VOLUMES     : /dev/sda1 [RAID5 Disk Image Storage - 24TB]');
            printLine('INT_NET     : 10.192.42.8 [ENCRYPTED SHA-256 TUNNEL]');
            printLine('CPU UNIT    : AMD EPYC Core-Grid @ 3.4GHz (128 Cores)');
            printLine('SECURITY    : GnuPG v2.3 // Firewalld Active // Tripwire Integrity');
            printLine('========================================================');
            break;

        default:
            printLine(`[-] COMMAND NOT RECOGNIZED: "${cmd}". Type "help" for forensic tools.`, 'text-glow-orange');
    }
    scrollToBottom();
}

// Simulated automated forensic scanning
function runForensicAnalysis(caseId) {
    const validCases = ['shadowkey', 'beacon', 'carver'];
    if (!validCases.includes(caseId)) {
        printLine(`[-] ERROR: Archive sector "${caseId}" not found in evidence lockers.`, 'text-glow-orange');
        return;
    }

    isScanRunning = true;
    printLine(`[*] INITIALIZING ACQUISITION & INTEGRITY VERIFICATION: CASE_${caseId.toUpperCase()}...`, 'text-glow-cyan');
    printLine('[*] Calculating SHA-256 integrity checksum for disk blocks...', 'text-glow-cyan');
    
    let step = 0;
    const progressInterval = setInterval(() => {
        if (step === 0) {
            printLine('[+] CHECKSUM VERIFIED: F6C9E3D15BDE24AF0AE62D4D0FFE719C...');
            printLine('[*] Loading raw image into indexing memory arrays...');
        } else if (step === 1) {
            printLine('[*] Carving binary headers for indicators of compromise (IOCs)...');
        } else if (step === 2) {
            if (caseId === 'shadowkey') {
                printLine('[!] DETECTED ENTROPY SPIKE: 7.94 (Suspicious of encrypted headers)');
                printLine('[!] Threat Signature Matched: Trojan:Win32/ShadowKey.ransom');
                printLine('[+] Carved file offset: 0x0045A9FF -> Payload registry payload extracted.');
            } else if (caseId === 'beacon') {
                printLine('[!] DETECTED BEACON PATTERN: Periodic GET requests to dynamic URLs.');
                printLine('[!] Threat Signature Matched: Beacon:HTTP/LateralFlow.agent');
                printLine('[+] Extracted C2 Address: hxxps://secure-data-tunnels[.]net/beacon/c2');
            } else if (caseId === 'carver') {
                printLine('[+] VAD (Virtual Address Descriptor) map scanned.');
                printLine('[!] Injected Process thread located in svchost.exe (PID: 1042).');
                printLine('[+] Carved DLL dumped: dump_injected_1042.dll (SHA1: B2C5D19...)');
            }
        } else if (step === 3) {
            printLine('[+] ANALYSIS SECTOR ACQUISITION COMPLETED.', 'text-glow-green');
            printLine('================ SCAN SUMMARY VERDICT ================');
            if (caseId === 'shadowkey') {
                printLine('Ransomware persistence identified in HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\Run.');
                printLine('Key recovery completed from Volatile Stack Frames.');
            } else if (caseId === 'beacon') {
                printLine('Intrusion pathway documented: Lateral hops via SMB and DNS tunnels.');
                printLine('Mitigation rule compiled (YARA rule uploaded).');
            } else if (caseId === 'carver') {
                printLine('Injected memory segment rebuilt successfully.');
                printLine('Decoupled malware hooks from kernel API structures.');
            }
            printLine('======================================================');
            clearInterval(progressInterval);
            isScanRunning = false;
        }
        step++;
        scrollToBottom();
    }, 1200);
}

// Simulated analysis trigger from case card click
function executeCaseScan(caseId) {
    // Scroll to panel-shell terminal input to ensure user sees interaction
    document.getElementById('panel-shell').scrollIntoView({ behavior: 'smooth' });
    terminalInput.focus();
    
    if (isScanRunning) {
        printLine('[-] ERROR: Busy. Analysis scanning in progress...', 'text-glow-orange');
        return;
    }
    
    printLine(`analyst@DFIR-WS:~$ analyze ${caseId}`, 'terminal-prompt-echo');
    runForensicAnalysis(caseId);
}

// Simulated text brute decryption visualizer
function runDecryptionSequence() {
    isScanRunning = true;
    printLine('[*] ACQUIRING CIPHERBLOCKS FOR BRUTE-FORCE DECRYPT PIPELINE...', 'text-glow-cyan');
    
    const cryptLines = [
        "CIPHER: AE89 F0B1 CC98 12DF E24F",
        "ATTEMPT: SEED=0x00FF00FF00FF...",
        "ATTEMPT: SEED=0xFA77DE88BC11...",
        "DECRYPT STATUS: CARVING COMPLETED."
    ];
    
    let lineIdx = 0;
    const interval = setInterval(() => {
        if (lineIdx < cryptLines.length) {
            // Print a dynamic scanning line that changes characters before finalizing
            let cycles = 0;
            const targetText = cryptLines[lineIdx];
            const displayLine = document.createElement('div');
            displayLine.className = 'term-line';
            terminalOutput.appendChild(displayLine);
            
            const decryptCycle = setInterval(() => {
                let randomChars = "";
                for(let i=0; i<targetText.length; i++) {
                    if (Math.random() > 0.6) {
                        randomChars += hexChars[Math.floor(Math.random() * 16)];
                    } else {
                        randomChars += targetText[i];
                    }
                }
                displayLine.textContent = `[DECRYPTING] ${randomChars}`;
                scrollToBottom();
                
                cycles++;
                if (cycles > 6) {
                    clearInterval(decryptCycle);
                    displayLine.textContent = `[+] ${targetText}`;
                    if (lineIdx === cryptLines.length - 1) {
                        printLine('[+] SECURE TRANSMISSION DECRYPTED SUCCESS.', 'text-glow-green');
                        printLine('DECRYPTED KEY VALUE: "DFIR_FORENSICS_CORE_UNLOCKED"', 'text-glow-cyan');
                        isScanRunning = false;
                    }
                }
            }, 80);
            
            lineIdx++;
        } else {
            clearInterval(interval);
        }
    }, 800);
}

// --- 4. SECURED COMMS TRANSMISSION (CONTACT FORM SIMULATION) ---
function handleSecureSend(event) {
    event.preventDefault();
    
    const sender = document.getElementById('form-sender').value;
    const channel = document.getElementById('form-channel').value;
    const msg = document.getElementById('form-evidence').value;
    const statusLog = document.getElementById('comms-status-log');
    const submitBtn = document.getElementById('submit-btn');

    if (!sender || !channel || !msg) return;

    // UI Feedback Lock
    submitBtn.disabled = true;
    submitBtn.textContent = "ESTABLISHING SHAKEHAND...";
    statusLog.className = "comms-status-log text-glow-orange";
    statusLog.textContent = "GENERATING EPHEMERAL SECURE SESSION KEY...";

    setTimeout(() => {
        statusLog.textContent = "ENCRYPTING DATA WITH PUBLIC PGP KEY...";
        submitBtn.textContent = "TRANSMITTING DATA...";
        
        // Print message log to Terminal
        printLine(`[!] INCOMING TRANSMISSION REQUEST FROM HOST [${sender}]`, 'text-glow-orange');
        printLine(`[*] SECURE CHANNEL ROUTE: ${channel}`, 'text-glow-cyan');
    }, 1500);

    setTimeout(() => {
        statusLog.className = "comms-status-log text-glow-green";
        statusLog.textContent = "TRANSMISSION SUCCESSFUL // LOG ENCRYPTED";
        submitBtn.disabled = false;
        submitBtn.textContent = "TRANSMIT_SECURE_PAYLOAD";
        
        printLine(`[+] TRANSMISSION CARVED & ARCHIVED SUCCESSFULLY FROM ${sender}.`, 'text-glow-green');
        
        // Clear input form
        document.getElementById('contact-form').reset();
    }, 3500);
}
