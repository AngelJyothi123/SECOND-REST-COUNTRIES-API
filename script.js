const countryListDiv = document.getElementById('country-list');
const searchInput = document.getElementById('search-input');
const filterCriteria = document.getElementById('filter-criteria');


function toTitleCase(str) {
    if (!str) return '';
    const lower = str.toLowerCase();
    return lower.charAt(0).toUpperCase() + lower.slice(1);
}




function sortCountries(countries) {
    return countries.sort((a, b) => {
        const nameA = a.name?.common.toUpperCase() || '';
        const nameB = b.name?.common.toUpperCase() || '';
        
        if (nameA < nameB) { 
            return -1;
        }
        if (nameA > nameB) {
            return 1;
        }
        return 0; // Names are equal
    });
}

 
async function fetchCountries() {
    countryListDiv.innerHTML = '<p class="loading">Searching...</p>';
    const criteria = filterCriteria.value;
    
     
    const rawValue = searchInput.value.trim(); 
    
     
    const searchValue = toTitleCase(rawValue); 
    
    let apiUrl = 'https://restcountries.com/v3.1/';

    
    if (searchValue === '') {
       
        apiUrl += 'all?fields=name,capital,region,flags,cca2';
    } else {
        
        switch (criteria) {
            case 'name':
            case 'code':
                
                apiUrl += `name/${searchValue}`;
                break;
            case 'capital':
                apiUrl += `capital/${searchValue}`;
                break;
            case 'region':
                apiUrl += `region/${searchValue}`;
                break;
            default:
                apiUrl += 'all?fields=name,capital,region,flags,cca2';
        }
    }

    
     try {
        const response = await fetch(apiUrl);
        
        if (!response.ok) {
            throw new Error(`HTTP error! Status: ${response.status}`);
        }
        
        const data = await response.json();

        if (Array.isArray(data) && data.length > 0) {
            // Sort the data alphabetically by country name
            const sortedData = sortCountries(data);
            
            displayCountries(sortedData);
        } else {
            countryListDiv.innerHTML = '<p>No countries found matching your criteria. Please try a different term.</p>';
        }

    } catch (error) {
        console.error('Error fetching data:', error);
        countryListDiv.innerHTML = `<p style="color: red;">Failed to load countries: ${error.message}.</p>`;
    }
}


function displayCountries(countries) {
    countryListDiv.innerHTML = ''; // Clear previous results

    countries.forEach(country => {
        const card = document.createElement('div');
        card.className = 'country-card';
        
        const countryName = country.name?.common || 'N/A';
        const capital = country.capital ? country.capital.join(', ') : 'N/A';
        const region = country.region || 'N/A';
        const flagUrl = country.flags?.png || '';
        const cca2 = country.cca2 || 'N/A';

        card.innerHTML = `
            <h3>${countryName}</h3>
            <p><strong>Capital:</strong> ${capital}</p>
            <p><strong>Region:</strong> ${region}</p>
            <p><strong>Code (CCA2):</strong> ${cca2}</p>
            ${flagUrl ? `<img src="${flagUrl}" alt="Flag of ${countryName}" style="width: 100px; border: 1px solid #ccc;">` : ''}
        `;
        countryListDiv.appendChild(card);
    });
}

// Enter Key Event Listener
// Add an event listener to the search input field
searchInput.addEventListener('keypress', (event) => {
    // Check if event the key pressed is the 'Enter' key
    if (event.key === 'Enter') {
        event.preventDefault(); // Prevent default form submission behavior
        fetchCountries();
    }
});

// Initial load of countries when the page loads
document.addEventListener('DOMContentLoaded', () => {
    fetchCountries();
});

//Card click and  center focus
countryListDiv.addEventListener("click", (e) => {
    const card = e.target.closest(".country-card");
    if (!card) return;

    document.body.classList.add("focus-mode");

    document.querySelectorAll(".country-card").forEach(c => {
        if (c !== card) {
            c.classList.add("hidden");
        } else {
            c.classList.add("focused");
        }
    });
});

// otuside click and reset
document.addEventListener("click", (e) => {
    if (e.target.closest(".country-card")) return;

    document.body.classList.remove("focus-mode");

    document.querySelectorAll(".country-card").forEach(c => {
        c.classList.remove("hidden", "focused");
    });
});


// dark mode toggles
const themeToggle = document.getElementById("theme-toggle");

themeToggle.addEventListener("click", () => {
    document.body.classList.toggle("dark");

    themeToggle.textContent = 
        document.body.classList.contains("dark")
        ? "☀️ Light Mode"
        : "🌙 Dark Mode";
});
