let propertiesData = [];

const elements = {
  container: document.getElementById('listings-grid'),
  search: document.getElementById('search-field'),
  type: document.getElementById('filter-type'),
  location: document.getElementById('filter-location'),
  price: document.getElementById('filter-price'),
};

function formatPrice(price) {
  return new Intl.NumberFormat('en-US').format(price);
}

function renderMessage(message) {
  if (!elements.container) {
    return;
  }

  elements.container.innerHTML = `<p role="status">${message}</p>`;
}

function displayProperties(properties) {
  if (!elements.container) {
    return;
  }

  elements.container.innerHTML = '';

  if (properties.length === 0) {
    renderMessage('No properties match your current filters.');
    return;
  }

  properties.forEach((property) => {
    const card = document.createElement('article');
    card.className = 'property-card';
    card.innerHTML = `
      <div class="property-image">
        <img src="${property.image}" alt="${property.alt || property.title}">
      </div>
      <div class="property-details">
        <h3 class="property-title">${property.title}</h3>
        <p class="property-location"><span class="material-icons" aria-hidden="true">location_on</span> ${property.location}</p>
        <div class="property-meta">
          <span><span class="material-icons" aria-hidden="true">home</span> ${property.type}</span>
          <span><span class="material-icons" aria-hidden="true">currency_rupee</span> ${formatPrice(property.price)}</span>
        </div>
        <button class="btn-details" type="button">View Details</button>
      </div>
    `;
    elements.container.appendChild(card);
  });
}

function populateLocationFilter(properties) {
  const uniqueLocations = [...new Set(properties.map((property) => property.location))].sort();

  elements.location.innerHTML = '<option value="">All</option>';
  uniqueLocations.forEach((location) => {
    const option = document.createElement('option');
    option.value = location;
    option.textContent = location;
    elements.location.appendChild(option);
  });
}

function applyFilters() {
  const searchTerm = elements.search.value.trim().toLowerCase();
  const typeFilter = elements.type.value;
  const locationFilter = elements.location.value;
  const maxPrice = Number(elements.price.value || Number.POSITIVE_INFINITY);

  const filtered = propertiesData.filter((property) => {
    const matchesSearch =
      property.title.toLowerCase().includes(searchTerm) ||
      property.location.toLowerCase().includes(searchTerm);
    const matchesType = !typeFilter || property.type === typeFilter;
    const matchesLocation = !locationFilter || property.location === locationFilter;
    const matchesPrice = property.price <= maxPrice;
    return matchesSearch && matchesType && matchesLocation && matchesPrice;
  });

  displayProperties(filtered);
}

function initFilters() {
  elements.search.addEventListener('input', applyFilters);
  elements.type.addEventListener('change', applyFilters);
  elements.location.addEventListener('change', applyFilters);
  elements.price.addEventListener('change', applyFilters);
}

function init() {
  const missingElement = Object.entries(elements).find(([, value]) => !value);
  if (missingElement) {
    console.error(`Missing required element: ${missingElement[0]}`);
    return;
  }

  fetch('properties.json')
    .then((response) => {
      if (!response.ok) {
        throw new Error(`Failed to fetch properties: ${response.status}`);
      }
      return response.json();
    })
    .then((data) => {
      propertiesData = data;
      populateLocationFilter(data);
      displayProperties(data);
      initFilters();
    })
    .catch((error) => {
      console.error(error);
      renderMessage('Unable to load listings at the moment. Please try again later.');
    });
}

init();
