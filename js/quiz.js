/**
 * 🧠 QUIZ.JS - Name That Breed!
 * 
 * This script demonstrates more advanced API usage:
 * 1. Fetching from multiple endpoints
 * 2. Parsing data from URLs
 * 3. Managing application state
 * 4. Randomizing and shuffling arrays
 * 5. Conditional DOM updates based on user interaction
 * 6. Dynamic styling changes
 * 7. Snark and mild derision
 * 
 * API Endpoints used:
 * - All breeds: https://dog.ceo/api/breeds/list/all
 * - Random image: https://dog.ceo/api/breeds/image/random
 * - This line is just here to see if you read this.  If you do. . .seek help.  Go pet a dog or something.
 */

// =============================================================
// STEP 1: Grab DOM Element References
// =============================================================

const loadingEl = document.getElementById('loading');
const quizContentEl = document.getElementById('quiz-content');
const quizImageEl = document.getElementById('quiz-image');
const quizOptionsEl = document.getElementById('quiz-options');
const feedbackAreaEl = document.getElementById('feedback-area');
const feedbackMessageEl = document.getElementById('feedback-message');
const feedbackImageEl = document.getElementById('feedback-image');
const feedbackImageContainer = document.getElementById('feedback-image-container');
const feedbackActionsEl = document.getElementById('feedback-actions');
const scoreEl = document.getElementById('score');
const streakEl = document.getElementById('streak');
const errorMessageEl = document.getElementById('error-message');

// =============================================================
// STEP 2: API Endpoints & Assets
// =============================================================

const API_ALL_BREEDS = 'https://dog.ceo/api/breeds/list/all';
const API_RANDOM_IMAGE = 'https://dog.ceo/api/breeds/image/random';

// Local image assets
const TREAT_IMAGE = 'images/High_Res-00079100514113_C1CB_PIM.jpg';
const SHAME_GIF = 'images/dug GIF.gif';
const WISDOM_PANEL_URL = 'https://www.wisdompanel.com/en-us/blog/breed-identifier';

// =============================================================
// STEP 3: Application State
// =============================================================
/**
 * We keep track of game state in an object.
 * This makes it easy to manage and reset.
 */

const gameState = {
    allBreeds: [],          // Array of all breed names (flattened)
    currentBreed: '',       // The correct answer for current round
    score: 0,               // Total correct answers
    streak: 0,              // Consecutive correct answers
    isAnswered: false       // Prevents multiple clicks
};

// =============================================================
// STEP 4: Initialize the Quiz
// =============================================================
/**
 * init() - Sets up the quiz by fetching breed list, then loading first question
 * 
 * We need to fetch the breed list FIRST because we need it to:
 * 1. Generate wrong answer options
 * 2. Have it ready before any questions are asked
 */

async function init() {
    console.log('🐕 Initializing quiz...');
    showLoading(true);
    
    try {
        // Fetch all breeds first - we only need to do this once!
        await fetchAllBreeds();
        
        // Now load the first question
        await loadNewQuestion();
        
    } catch (error) {
        console.error('🚨 Initialization failed:', error);
        showError(`Couldn't fetch the breeds. The dogs must be napping! Error: ${error.message}`);
    }
}

// =============================================================
// STEP 5: Fetch All Breeds
// =============================================================
/**
 * fetchAllBreeds() - Gets the complete list of breeds from the API
 * 
 * The API returns breeds in this format:
 * {
 *   "message": {
 *     "bulldog": ["boston", "english", "french"],
 *     "husky": [],
 *     "retriever": ["golden", "labrador"]
 *   },
 *   "status": "success"
 * }
 * 
 * We need to flatten this into a simple array of breed names.
 * Sub-breeds become "subbreed breed" (e.g., "boston bulldog")
 */

async function fetchAllBreeds() {
    console.log('📋 Fetching breed list...');
    
    const response = await fetch(API_ALL_BREEDS);
    
    if (!response.ok) {
        throw new Error(`Failed to fetch breeds: ${response.status}`);
    }
    
    const data = await response.json();
    console.log('📦 Raw breed data:', data);
    
    // Flatten the nested object into an array of breed names
    gameState.allBreeds = flattenBreeds(data.message);
    
    console.log(`✅ Loaded ${gameState.allBreeds.length} breeds!`);
    console.log('🐕 Sample breeds:', gameState.allBreeds.slice(0, 10));
}

/**
 * flattenBreeds() - Converts nested breed object to flat array
 * @param {Object} breedsObject - The nested breeds object from API
 * @returns {string[]} - Flat array of breed names
 * 
 * Handles both main breeds and sub-breeds.
 * "retriever": ["golden", "labrador"] becomes ["golden retriever", "labrador retriever"]
 * "husky": [] becomes ["husky"]
 */

function flattenBreeds(breedsObject) {
    const breeds = [];
    
    // Object.entries() gives us [key, value] pairs to iterate
    for (const [breed, subBreeds] of Object.entries(breedsObject)) {
        if (subBreeds.length === 0) {
            // No sub-breeds, just add the main breed
            breeds.push(breed);
        } else {
            // Has sub-breeds: combine "subbreed breed" format
            for (const subBreed of subBreeds) {
                breeds.push(`${subBreed} ${breed}`);
            }
        }
    }
    
    return breeds;
}

// =============================================================
// STEP 6: Load a New Question
// =============================================================
/**
 * loadNewQuestion() - Fetches random dog and sets up the quiz question
 */

async function loadNewQuestion() {
    console.log('🎲 Loading new question...');
    showLoading(true);
    hideError();
    resetQuestionState();
    
    try {
        // Fetch a random dog image
        const response = await fetch(API_RANDOM_IMAGE);
        
        if (!response.ok) {
            throw new Error(`Failed to fetch random dog: ${response.status}`);
        }
        
        const data = await response.json();
        const imageUrl = data.message;
        
        console.log('🖼️ Random dog URL:', imageUrl);
        
        // Extract the breed from the URL
        gameState.currentBreed = extractBreedFromUrl(imageUrl);
        console.log('🐕 Correct breed:', gameState.currentBreed);
        
        // Display the image
        quizImageEl.src = imageUrl;
        quizImageEl.alt = `Mystery dog - guess the breed!`;
        
        // Generate answer options (1 correct + 4 wrong)
        const options = generateOptions(gameState.currentBreed);
        console.log('📝 Options:', options);
        
        // Render the buttons
        renderOptions(options);
        
        // Show the quiz content
        showLoading(false);
        quizContentEl.classList.remove('hidden');
        
    } catch (error) {
        console.error('🚨 Failed to load question:', error);
        showError(`Couldn't fetch a dog! ${error.message}`);
        showLoading(false);
    }
}

// =============================================================
// STEP 7: Extract Breed from Image URL
// =============================================================
/**
 * extractBreedFromUrl() - Parses the breed name from Dog API image URL
 * @param {string} url - The image URL from the API
 * @returns {string} - The formatted breed name
 * 
 * URL format: https://images.dog.ceo/breeds/BREED-SUBBREED/filename.jpg
 * or: https://images.dog.ceo/breeds/BREED/filename.jpg
 * 
 * Examples:
 * - ".../breeds/hound-afghan/..." → "afghan hound"
 * - ".../breeds/husky/..." → "husky"
 * - ".../breeds/retriever-golden/..." → "golden retriever"
 */

function extractBreedFromUrl(url) {
    // Split URL by '/' and find the breeds segment
    const parts = url.split('/');
    
    // Find the index of 'breeds' in the path
    const breedsIndex = parts.indexOf('breeds');
    
    // The breed info is right after 'breeds'
    const breedSegment = parts[breedsIndex + 1];
    
    console.log('🔍 Parsing breed segment:', breedSegment);
    
    // Check if it has a sub-breed (contains hyphen)
    if (breedSegment.includes('-')) {
        // Format: "breed-subbreed" → "subbreed breed"
        const [mainBreed, subBreed] = breedSegment.split('-');
        return `${subBreed} ${mainBreed}`;
    } else {
        // Just the main breed
        return breedSegment;
    }
}

// =============================================================
// STEP 8: Generate Quiz Options
// =============================================================
/**
 * generateOptions() - Creates array of 5 options (1 correct, 4 random wrong)
 * @param {string} correctBreed - The correct answer
 * @returns {string[]} - Shuffled array of 5 breed options
 */

function generateOptions(correctBreed) {
    // Filter out the correct answer from possible wrong answers
    const wrongOptions = gameState.allBreeds.filter(
        breed => breed !== correctBreed
    );
    
    // Shuffle and take 4 random wrong answers
    const shuffledWrong = shuffleArray([...wrongOptions]);
    const selectedWrong = shuffledWrong.slice(0, 4);
    
    // Combine correct + wrong answers
    const allOptions = [correctBreed, ...selectedWrong];
    
    // Shuffle again so correct answer isn't always first!
    return shuffleArray(allOptions);
}

/**
 * shuffleArray() - Randomizes array order using Fisher-Yates algorithm
 * @param {Array} array - Array to shuffle
 * @returns {Array} - Shuffled array (mutates original)
 * 
 * Fisher-Yates is the gold standard for unbiased shuffling.
 * It iterates backwards, swapping each element with a random earlier one.
 */

function shuffleArray(array) {
    for (let i = array.length - 1; i > 0; i--) {
        // Pick random index from 0 to i
        const j = Math.floor(Math.random() * (i + 1));
        // Swap elements using destructuring
        [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
}

// =============================================================
// STEP 9: Render Answer Buttons
// =============================================================
/**
 * renderOptions() - Creates and displays the answer buttons
 * @param {string[]} options - Array of breed options to display
 */

function renderOptions(options) {
    // Clear existing buttons
    quizOptionsEl.innerHTML = '';
    
    // Create a button for each option
    options.forEach(option => {
        const button = document.createElement('button');
        button.className = 'quiz-option';
        button.textContent = formatBreedName(option);
        
        // Add click handler
        button.addEventListener('click', () => handleAnswer(option, button));
        
        quizOptionsEl.appendChild(button);
    });
}

/**
 * formatBreedName() - Capitalizes breed name for display
 * @param {string} breed - Raw breed name (lowercase)
 * @returns {string} - Formatted breed name
 */

function formatBreedName(breed) {
    return breed
        .split(' ')
        .map(word => word.charAt(0).toUpperCase() + word.slice(1))
        .join(' ');
}

// =============================================================
// STEP 10: Handle Answer Selection
// =============================================================
/**
 * handleAnswer() - Processes user's answer selection
 * @param {string} selectedBreed - The breed the user clicked
 * @param {HTMLElement} clickedButton - The button element clicked
 */

function handleAnswer(selectedBreed, clickedButton) {
    // Prevent multiple clicks
    if (gameState.isAnswered) return;
    gameState.isAnswered = true;
    
    // Disable all buttons
    const allButtons = quizOptionsEl.querySelectorAll('.quiz-option');
    allButtons.forEach(btn => btn.disabled = true);
    
    // Check if correct
    const isCorrect = selectedBreed === gameState.currentBreed;
    
    console.log(`🎯 Selected: ${selectedBreed}, Correct: ${gameState.currentBreed}, Result: ${isCorrect ? '✅' : '❌'}`);
    
    // Highlight the clicked button
    clickedButton.classList.add(isCorrect ? 'correct' : 'incorrect');
    
    // If wrong, also highlight the correct answer
    if (!isCorrect) {
        allButtons.forEach(btn => {
            if (btn.textContent === formatBreedName(gameState.currentBreed)) {
                btn.classList.add('correct');
            }
        });
    }
    
    // Update score and streak
    if (isCorrect) {
        gameState.score++;
        gameState.streak++;
    } else {
        gameState.streak = 0;
    }
    updateScoreDisplay();
    
    // Show appropriate feedback
    showFeedback(isCorrect);
}

// =============================================================
// STEP 11: Show Feedback (Correct/Incorrect)
// =============================================================
/**
 * showFeedback() - Displays feedback based on answer correctness
 * @param {boolean} isCorrect - Whether the answer was correct
 */

function showFeedback(isCorrect) {
    // Set background color on body
    document.body.style.backgroundColor = isCorrect ? '#90EE90' : '#8B4513';
    
    // Set feedback message
    if (isCorrect) {
        const messages = [
            "🎉 Pawsitively correct!",
            "🌟 You're barking up the right tree!",
            "🏆 Top dog! You nailed it!",
            "✨ Fur-tastic work!",
            "🎾 Good catch! You fetched the right answer!"
        ];
        feedbackMessageEl.textContent = messages[Math.floor(Math.random() * messages.length)];
        feedbackMessageEl.className = 'quiz-feedback correct';
        
        // Show treat image
        feedbackImageEl.src = TREAT_IMAGE;
        feedbackImageEl.alt = 'Delicious dog treat - you earned it!';
        
    } else {
        const messages = [
            "😅 Ruh roh! That's not quite right...",
            "🐾 Oops! Even good dogs make mistakes!",
            "😬 Not this time, pup!",
            "🙈 That's a bit ruff..."
        ];
        feedbackMessageEl.textContent = `${messages[Math.floor(Math.random() * messages.length)]} It was a ${formatBreedName(gameState.currentBreed)}!`;
        feedbackMessageEl.className = 'quiz-feedback incorrect';
        
        // Show shame gif
        feedbackImageEl.src = SHAME_GIF;
        feedbackImageEl.alt = 'Dog of shame';
    }
    
    // Render action buttons
    renderFeedbackActions(isCorrect);
    
    // Show the feedback area
    feedbackAreaEl.classList.remove('hidden');
}

/**
 * renderFeedbackActions() - Creates action buttons based on result
 * @param {boolean} isCorrect - Whether the answer was correct
 */

function renderFeedbackActions(isCorrect) {
    feedbackActionsEl.innerHTML = '';
    
    // "Try Again" button (always shown)
    const tryAgainBtn = document.createElement('button');
    tryAgainBtn.className = 'btn-primary';
    tryAgainBtn.textContent = '🔄 Try Another!';
    tryAgainBtn.addEventListener('click', () => {
        // Reset background color
        document.body.style.backgroundColor = '';
        loadNewQuestion();
    });
    feedbackActionsEl.appendChild(tryAgainBtn);
    
    // If incorrect, add link to breed identifier
    if (!isCorrect) {
        const learnLink = document.createElement('a');
        learnLink.href = WISDOM_PANEL_URL;
        learnLink.target = '_blank';
        learnLink.rel = 'noopener noreferrer';
        learnLink.className = 'btn-secondary';
        learnLink.textContent = '📚 Learn to ID Breeds';
        learnLink.style.marginLeft = '1rem';
        feedbackActionsEl.appendChild(learnLink);
    }
}

// =============================================================
// STEP 12: Helper Functions
// =============================================================

/**
 * resetQuestionState() - Resets UI for new question
 */
function resetQuestionState() {
    gameState.isAnswered = false;
    feedbackAreaEl.classList.add('hidden');
    quizOptionsEl.innerHTML = '';
}

/**
 * updateScoreDisplay() - Updates the score and streak display
 */
function updateScoreDisplay() {
    scoreEl.textContent = gameState.score;
    streakEl.textContent = gameState.streak;
}

/**
 * showLoading() - Shows/hides loading spinner
 */
function showLoading(show) {
    if (show) {
        loadingEl.classList.remove('hidden');
        quizContentEl.classList.add('hidden');
    } else {
        loadingEl.classList.add('hidden');
    }
}

/**
 * showError() - Displays error message
 */
function showError(message) {
    errorMessageEl.textContent = message;
    errorMessageEl.classList.remove('hidden');
}

/**
 * hideError() - Hides error message
 */
function hideError() {
    errorMessageEl.classList.add('hidden');
}

// =============================================================
// STEP 13: Start the Quiz!
// =============================================================

// Initialize when the page loads
init();

console.log('🧠 Quiz script loaded! Let the breed identification begin!');
