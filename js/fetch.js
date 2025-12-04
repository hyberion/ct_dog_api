/**
 * 🐕 FETCH.JS - Learning to Fetch (the JavaScript way!)
 * 
 * This script demonstrates:
 * 1. Grabbing DOM element references with getElementById
 * 2. Making asynchronous API calls with fetch()
 * 3. Working with Promises and async/await
 * 4. Parsing JSON responses
 * 5. Dynamic DOM manipulation
 * 6. Basic error handling
 * 
 * API Documentation: https://dog.ceo/dog-api/documentation/random
 */

// =============================================================
// STEP 1: Grab references to our HTML elements
// =============================================================
// We use getElementById to create JavaScript references to DOM elements.
// Think of these as "handles" we can use to manipulate the page.

const fetchBtn = document.getElementById('fetch-btn');
const dogContainer = document.getElementById('dog-container');
const loadingIndicator = document.getElementById('loading');
const errorMessage = document.getElementById('error-message');

// The API endpoint - this returns a random dog image URL
const DOG_API_URL = 'https://dog.ceo/api/breeds/image/random';


// =============================================================
// STEP 2: Define our async function to fetch a dog image
// =============================================================
/**
 * getSingleDogImage - Fetches a random dog image from the Dog API
 * 
 * This function is marked 'async' which means:
 * - It will always return a Promise
 * - We can use the 'await' keyword inside it
 * - It allows us to write asynchronous code that LOOKS synchronous
 * 
 * Why async? Because fetch() returns a Promise, and we need to
 * wait for the network request to complete before we can use the data.
 */
async function getSingleDogImage() {
    
    // Show loading state - good UX tells users something is happening!
    showLoading(true);
    hideError();
    
    try {
        // ---------------------------------------------------------
        // THE FETCH CALL
        // ---------------------------------------------------------
        // fetch() initiates a network request and returns a Promise.
        // 
        // The Promise resolves to a Response object - NOT the actual data!
        // The Response object contains info about the response (status, headers)
        // and methods to extract the body content.
        //
        // 'await' pauses execution here until the Promise resolves.
        // Without await, we'd get a Promise object instead of the Response.
        
        console.log('🐕 Fetching a random dog image...');
        const response = await fetch(DOG_API_URL);
        
        // ---------------------------------------------------------
        // CHECK IF THE REQUEST WAS SUCCESSFUL
        // ---------------------------------------------------------
        // fetch() doesn't reject on HTTP errors (404, 500, etc.)
        // It only rejects on network failures.
        // We need to check response.ok manually!
        
        if (!response.ok) {
            throw new Error(`HTTP error! Status: ${response.status}`);
        }
        
        // ---------------------------------------------------------
        // PARSE THE JSON RESPONSE
        // ---------------------------------------------------------
        // response.json() ALSO returns a Promise!
        // It reads the response body and parses it as JSON.
        // 
        // The Dog API returns an object like:
        // {
        //     "message": "https://images.dog.ceo/breeds/hound-afghan/n02088094_1003.jpg",
        //     "status": "success"
        // }
        
        const data = await response.json();
        
        // Log the data to console - helpful for debugging!
        console.log('📦 Data received:', data);
        console.log('🖼️ Image URL:', data.message);
        
        // ---------------------------------------------------------
        // UPDATE THE DOM WITH OUR NEW IMAGE
        // ---------------------------------------------------------
        // Now that we have the image URL, we can display it!
        
        displayDogImage(data.message);
        
    } catch (error) {
        // ---------------------------------------------------------
        // ERROR HANDLING
        // ---------------------------------------------------------
        // If anything goes wrong (network error, JSON parse error, etc.)
        // we catch it here and show a friendly message.
        
        console.error('🚨 Fetch failed:', error);
        showError(`Ruh roh! Something went wrong: ${error.message}`);
        
    } finally {
        // ---------------------------------------------------------
        // CLEANUP
        // ---------------------------------------------------------
        // 'finally' runs whether the try succeeded or failed.
        // Perfect for cleanup tasks like hiding the loading spinner.
        
        showLoading(false);
    }
}


// =============================================================
// STEP 3: DOM Manipulation Helper Functions
// =============================================================

/**
 * displayDogImage - Creates an img element and adds it to the container
 * @param {string} imageUrl - The URL of the dog image to display
 */
function displayDogImage(imageUrl) {
    // Clear any previously displayed content (image or placeholder text)
    // Setting innerHTML to empty string removes all child elements
    dogContainer.innerHTML = '';
    
    // Create a new <img> element
    // document.createElement() makes a new HTML element in memory
    // It's not on the page yet - we need to append it!
    const img = document.createElement('img');
    
    // Set the image source to our fetched URL
    img.src = imageUrl;
    
    // Add alt text for accessibility (screen readers, broken images)
    img.alt = 'A randomly fetched good boy (or girl)!';
    
    // Add a CSS class for styling
    img.className = 'dog-image';
    
    // Add a load event to handle when the image finishes loading
    img.onload = () => {
        console.log('🎉 Image loaded successfully!');
        img.classList.add('loaded');
    };
    
    // Append the image to our container
    // This is when the element actually appears on the page!
    dogContainer.appendChild(img);
    
    console.log('✅ Image element created and appended to DOM');
}

/**
 * showLoading - Shows or hides the loading indicator
 * @param {boolean} isLoading - Whether to show the loading state
 */
function showLoading(isLoading) {
    if (isLoading) {
        loadingIndicator.classList.remove('hidden');
    } else {
        loadingIndicator.classList.add('hidden');
    }
}

/**
 * showError - Displays an error message to the user
 * @param {string} message - The error message to display
 */
function showError(message) {
    errorMessage.textContent = message;
    errorMessage.classList.remove('hidden');
}

/**
 * hideError - Hides the error message
 */
function hideError() {
    errorMessage.classList.add('hidden');
    errorMessage.textContent = '';
}


// =============================================================
// STEP 4: Wire up the event listener
// =============================================================
/**
 * addEventListener connects our button to our function.
 * 
 * When the button is clicked, getSingleDogImage() will be called.
 * 
 * Why addEventListener instead of onclick?
 * - Separation of concerns (HTML structure vs behavior)
 * - Can attach multiple listeners to same element
 * - More control over event propagation
 */

fetchBtn.addEventListener('click', getSingleDogImage);

// Log a message so we know the script loaded successfully
console.log('🐕 Fetch script loaded! Ready to fetch some dogs!');
