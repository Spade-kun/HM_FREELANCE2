// ============================================
// Lantapan MultiRide Transport Service
// Main JavaScript File
// ============================================

// ============================================
// Global Variables and Constants
// ============================================
const VEHICLE_DATA = {
    motorcycle: {
        name: 'Motorcycle',
        capacity: 2,
        basePrice: 200,
        pricePerKm: 15,
        icon: 'fa-motorcycle'
    },
    sedan: {
        name: 'Sedan',
        capacity: 4,
        basePrice: 500,
        pricePerKm: 25,
        icon: 'fa-car'
    },
    suv: {
        name: 'SUV',
        capacity: 6,
        basePrice: 800,
        pricePerKm: 35,
        icon: 'fa-car-side'
    },
    van: {
        name: 'Van',
        capacity: 12,
        basePrice: 1200,
        pricePerKm: 45,
        icon: 'fa-shuttle-van'
    }
};

const DESTINATIONS = {
    'Cinchona Forest Reserve': 12,
    'Mount Kitanglad': 15,
    'Binahon Agro-Forestry Farm': 10,
    'Chukoohills Café & Resto': 6,
    'Café sa Bukid': 7,
    'Tigbe Spring Resort': 9,
    'Queen Heart Resort': 9,
    'Ayahay': 8,
    'Soil Painting Gallery – Salima Saway': 11,
    'El Paso (Restaurant & Grounds)': 10
};

let currentBookingData = {};
let bookingToCancel = null;

// ============================================
// Initialization
// ============================================
document.addEventListener('DOMContentLoaded', function() {
    initializeNavigation();
    initializeBookingForm();
    initializeMyBookingsPage();
    checkUrlParameters();
});

// ============================================
// Navigation Functions
// ============================================
function initializeNavigation() {
    const hamburger = document.querySelector('.hamburger');
    const navMenu = document.querySelector('.nav-menu');

    if (hamburger && navMenu) {
        hamburger.addEventListener('click', function() {
            navMenu.classList.toggle('active');
        });

        // Close menu when clicking on a link
        document.querySelectorAll('.nav-menu a').forEach(link => {
            link.addEventListener('click', function() {
                navMenu.classList.remove('active');
            });
        });
    }
}

// ============================================
// Check URL Parameters
// ============================================
function checkUrlParameters() {
    const urlParams = new URLSearchParams(window.location.search);
    const vehicle = urlParams.get('vehicle');
    const destination = urlParams.get('destination');

    if (vehicle && document.getElementById('bookingForm')) {
        const vehicleInput = document.querySelector(`input[name="vehicleType"][value="${vehicle}"]`);
        if (vehicleInput) {
            vehicleInput.checked = true;
            updateBookingSummary();
        }
    }

    if (destination && document.getElementById('bookingForm')) {
        const destinationSelect = document.getElementById('primaryDestination');
        if (destinationSelect) {
            for (let option of destinationSelect.options) {
                if (option.value.toLowerCase().includes(destination.toLowerCase())) {
                    destinationSelect.value = option.value;
                    updateBookingSummary();
                    break;
                }
            }
        }
    }
}

// ============================================
// Booking Form Initialization
// ============================================
function initializeBookingForm() {
    const bookingForm = document.getElementById('bookingForm');
    if (!bookingForm) return;

    // Set minimum date to today
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('travelDate').setAttribute('min', today);
    document.getElementById('returnDate').setAttribute('min', today);

    // Trip type change
    document.querySelectorAll('input[name="tripType"]').forEach(radio => {
        radio.addEventListener('change', function() {
            const returnSection = document.getElementById('returnDateSection');
            if (this.value === 'round-trip') {
                returnSection.style.display = 'flex';
            } else {
                returnSection.style.display = 'none';
            }
            updateBookingSummary();
        });
    });

    // Vehicle type change
    document.querySelectorAll('input[name="vehicleType"]').forEach(radio => {
        radio.addEventListener('change', function() {
            checkPassengerCapacity();
            updateBookingSummary();
        });
    });

    // Number of passengers change
    document.getElementById('numPassengers').addEventListener('input', function() {
        checkPassengerCapacity();
        updateBookingSummary();
    });

    // Pickup location change
    document.getElementById('pickupLocation').addEventListener('change', updateBookingSummary);

    // Destination change
    document.getElementById('primaryDestination').addEventListener('change', updateBookingSummary);

    // Date and time changes
    document.getElementById('travelDate').addEventListener('change', updateBookingSummary);
    document.getElementById('travelTime').addEventListener('change', updateBookingSummary);

    // Special needs checkboxes
    const specialNeedsCheckboxes = document.querySelectorAll('#isPWD, #isSenior, #needsAssistance');
    specialNeedsCheckboxes.forEach(checkbox => {
        checkbox.addEventListener('change', function() {
            const detailsSection = document.getElementById('specialNeedsDetails');
            const anyChecked = Array.from(specialNeedsCheckboxes).some(cb => cb.checked);
            detailsSection.style.display = anyChecked ? 'block' : 'none';
            
            const summarySpecialNeeds = document.getElementById('summarySpecialNeeds');
            summarySpecialNeeds.style.display = anyChecked ? 'block' : 'none';
            
            updateBookingSummary();
        });
    });

    // Add destination button
    document.getElementById('addDestination').addEventListener('click', addDestinationField);

    // Form submission
    bookingForm.addEventListener('submit', handleBookingSubmit);

    // Initial summary update
    updateBookingSummary();
}

// ============================================
// Passenger Capacity Check
// ============================================
function checkPassengerCapacity() {
    const selectedVehicle = document.querySelector('input[name="vehicleType"]:checked');
    const numPassengers = parseInt(document.getElementById('numPassengers').value) || 0;
    const warningElement = document.getElementById('capacityWarning');

    if (selectedVehicle && numPassengers > 0) {
        const capacity = parseInt(selectedVehicle.dataset.capacity);
        
        if (numPassengers > capacity) {
            warningElement.textContent = `⚠️ ${VEHICLE_DATA[selectedVehicle.value].name} can only accommodate ${capacity} passengers. Please select a larger vehicle.`;
            warningElement.style.display = 'block';
            return false;
        } else {
            warningElement.style.display = 'none';
            return true;
        }
    }
    return true;
}

// ============================================
// Add Additional Destination Field
// ============================================
let destinationCount = 0;

function addDestinationField() {
    destinationCount++;
    const container = document.getElementById('additionalDestinations');
    
    const destinationDiv = document.createElement('div');
    destinationDiv.className = 'form-group';
    destinationDiv.id = `destination-${destinationCount}`;
    destinationDiv.innerHTML = `
        <label for="additionalDest${destinationCount}">Additional Destination ${destinationCount}</label>
        <div style="display: flex; gap: 0.5rem;">
            <select id="additionalDest${destinationCount}" name="additionalDestination${destinationCount}" style="flex: 1;">
                <option value="">Select destination</option>
                <option value="Cinchona Forest Reserve" data-distance="12">Cinchona Forest Reserve (Brgy. Kaatuan) — 12 km</option>
                <option value="Mount Kitanglad" data-distance="15">Mount Kitanglad & Mount Dulang‑Dulang — 15 km</option>
                <option value="Binahon Agro-Forestry Farm" data-distance="10">Binahon Agro‑Forestry Farm (Brgy. Songco) — 10 km</option>
                <option value="Chukoohills Café & Resto" data-distance="6">Chukoohills Café & Resto (Brgy. Kaatuan) — 6 km</option>
                <option value="Café sa Bukid" data-distance="7">Café sa Bukid (Brgy. Kibangay) — 7 km</option>
                <option value="Tigbe Spring Resort" data-distance="9">Tigbe Spring Resort (Brgy. Kulasihan) — 9 km</option>
                <option value="Queen Heart Resort" data-distance="9">Queen Heart Resort (Brgy. Kulasihan) — 9 km</option>
                <option value="Ayahay" data-distance="8">Ayahay (Brgy. Kibangay) — 8 km</option>
                <option value="Soil Painting Gallery – Salima Saway" data-distance="11">Soil Painting Gallery – Salima Saway (Brgy. Songco) — 11 km</option>
                <option value="El Paso (Restaurant & Grounds)" data-distance="10">El Paso (Restaurant & Grounds) (Brgy. Songco) — 10 km</option>
            </select>
            <button type="button" class="btn btn-outline btn-small" onclick="removeDestination(${destinationCount})" style="background: #ef4444; color: white; border-color: #ef4444;">
                <i class="fas fa-times"></i>
            </button>
        </div>
    `;
    
    container.appendChild(destinationDiv);
    
    document.getElementById(`additionalDest${destinationCount}`).addEventListener('change', updateBookingSummary);
}

function removeDestination(id) {
    const element = document.getElementById(`destination-${id}`);
    if (element) {
        element.remove();
        updateBookingSummary();
    }
}

// ============================================
// Update Booking Summary
// ============================================
function updateBookingSummary() {
    // Get form values
    const selectedVehicle = document.querySelector('input[name="vehicleType"]:checked');
    const tripType = document.querySelector('input[name="tripType"]:checked');
    const numPassengers = document.getElementById('numPassengers').value;
    const pickup = document.getElementById('pickupLocation').value;
    const primaryDest = document.getElementById('primaryDestination');
    const travelDate = document.getElementById('travelDate').value;
    const travelTime = document.getElementById('travelTime').value;
    const isPWD = document.getElementById('isPWD').checked;
    const isSenior = document.getElementById('isSenior').checked;

    // Update summary display
    if (selectedVehicle) {
        document.getElementById('summaryVehicle').textContent = VEHICLE_DATA[selectedVehicle.value].name;
    }

    document.getElementById('summaryPassengers').textContent = numPassengers;
    
    if (tripType) {
        const tripTypeText = tripType.value === 'one-way' ? 'One-Way Trip' : 
                            tripType.value === 'round-trip' ? 'Round Trip' : 
                            'Multi-Destination Tour';
        document.getElementById('summaryTripType').textContent = tripTypeText;
    }

    document.getElementById('summaryPickup').textContent = pickup || 'Not selected';
    document.getElementById('summaryDestination').textContent = primaryDest.value || 'Not selected';

    // Update additional destinations
    const additionalDestsContainer = document.getElementById('summaryAdditionalDestinations');
    additionalDestsContainer.innerHTML = '';
    
    document.querySelectorAll('[id^="additionalDest"]').forEach((select, index) => {
        if (select.value) {
            const destItem = document.createElement('div');
            destItem.className = 'summary-item';
            destItem.innerHTML = `
                <span class="summary-label"><i class="fas fa-map-pin"></i> Stop ${index + 2}:</span>
                <span class="summary-value">${select.value}</span>
            `;
            additionalDestsContainer.appendChild(destItem);
        }
    });

    if (travelDate) {
        const dateObj = new Date(travelDate);
        const formattedDate = dateObj.toLocaleDateString('en-US', { 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric' 
        });
        document.getElementById('summaryDate').textContent = formattedDate;
    } else {
        document.getElementById('summaryDate').textContent = 'Not selected';
    }

    document.getElementById('summaryTime').textContent = travelTime || 'Not selected';

    // Calculate pricing
    calculatePrice(selectedVehicle, tripType, primaryDest, isPWD, isSenior);
}

// ============================================
// Calculate Price
// ============================================
function calculatePrice(selectedVehicle, tripType, primaryDest, isPWD, isSenior) {
    if (!selectedVehicle) return;

    const vehicleType = selectedVehicle.value;
    const basePrice = VEHICLE_DATA[vehicleType].basePrice;
    const pricePerKm = VEHICLE_DATA[vehicleType].pricePerKm;

    // Calculate distance
    let totalDistance = 0;
    if (primaryDest && primaryDest.value) {
        const selectedOption = primaryDest.options[primaryDest.selectedIndex];
        totalDistance = parseInt(selectedOption.dataset.distance) || 0;
    }

    // Add additional destinations
    document.querySelectorAll('[id^="additionalDest"]').forEach(select => {
        if (select.value) {
            const selectedOption = select.options[select.selectedIndex];
            totalDistance += parseInt(selectedOption.dataset.distance) || 0;
        }
    });

    const distanceFee = totalDistance * pricePerKm;
    
    // Calculate return trip
    let returnFee = 0;
    const returnFeeItem = document.getElementById('returnFeeItem');
    if (tripType && tripType.value === 'round-trip') {
        returnFee = (basePrice + distanceFee) * 0.9; // 10% discount on return
        returnFeeItem.style.display = 'flex';
        document.getElementById('returnFee').textContent = `₱${returnFee.toFixed(0)}`;
    } else {
        returnFeeItem.style.display = 'none';
    }

    // Calculate subtotal
    let subtotal = basePrice + distanceFee + returnFee;

    // Apply PWD/Senior discount
    let discount = 0;
    const discountItem = document.getElementById('discountItem');
    if (isPWD || isSenior) {
        discount = subtotal * 0.20; // 20% discount
        discountItem.style.display = 'flex';
        document.getElementById('discountAmount').textContent = `-₱${discount.toFixed(0)}`;
    } else {
        discountItem.style.display = 'none';
    }

    const totalFare = subtotal - discount;

    // Update display
    document.getElementById('baseFare').textContent = `₱${basePrice}`;
    document.getElementById('distanceFee').textContent = `₱${distanceFee.toFixed(0)}`;
    document.getElementById('totalFare').textContent = `₱${totalFare.toFixed(0)}`;
}

// ============================================
// Handle Booking Form Submission
// ============================================
function handleBookingSubmit(event) {
    event.preventDefault();

    // Validate passenger capacity
    if (!checkPassengerCapacity()) {
        alert('Please select an appropriate vehicle for the number of passengers.');
        return;
    }

    // Collect form data
    const formData = new FormData(event.target);
    const bookingData = {
        bookingId: generateBookingId(),
        timestamp: new Date().toISOString(),
        status: 'confirmed',
        
        // Trip details
        tripType: formData.get('tripType'),
        vehicleType: formData.get('vehicleType'),
        
        // Locations
        pickupLocation: formData.get('pickupLocation'),
        primaryDestination: formData.get('primaryDestination'),
        additionalDestinations: [],
        
        // Date and time
        travelDate: formData.get('travelDate'),
        travelTime: formData.get('travelTime'),
        returnDate: formData.get('returnDate'),
        returnTime: formData.get('returnTime'),
        
        // Passenger info
        numPassengers: formData.get('numPassengers'),
        luggage: formData.get('luggage'),
        
        // Special accommodations
        isPWD: formData.get('isPWD') === 'on',
        isSenior: formData.get('isSenior') === 'on',
        needsAssistance: formData.get('needsAssistance') === 'on',
        specialNeedsText: formData.get('specialNeedsText'),
        
        // Contact info
        fullName: formData.get('fullName'),
        email: formData.get('email'),
        phone: formData.get('phone'),
        emergencyContact: formData.get('emergencyContact'),
        
        // Notes
        additionalNotes: formData.get('additionalNotes'),
        
        // Pricing
        totalFare: document.getElementById('totalFare').textContent
    };

    // Collect additional destinations
    let destIndex = 1;
    while (formData.get(`additionalDestination${destIndex}`)) {
        const dest = formData.get(`additionalDestination${destIndex}`);
        if (dest) {
            bookingData.additionalDestinations.push(dest);
        }
        destIndex++;
    }

    // Save to localStorage
    saveBooking(bookingData);

    // Show confirmation modal
    showConfirmationModal(bookingData.bookingId);

    // Reset form
    event.target.reset();
    updateBookingSummary();
}

// ============================================
// Generate Booking ID
// ============================================
function generateBookingId() {
    const prefix = 'LMR';
    const date = new Date();
    const year = date.getFullYear().toString().slice(-2);
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
    
    return `${prefix}${year}${month}${day}${random}`;
}

// ============================================
// Local Storage Functions
// ============================================
function saveBooking(bookingData) {
    let bookings = JSON.parse(localStorage.getItem('bookings')) || [];
    bookings.push(bookingData);
    localStorage.setItem('bookings', JSON.stringify(bookings));
}

function getBookings() {
    return JSON.parse(localStorage.getItem('bookings')) || [];
}

function updateBookingStatus(bookingId, newStatus) {
    let bookings = getBookings();
    const index = bookings.findIndex(b => b.bookingId === bookingId);
    
    if (index !== -1) {
        bookings[index].status = newStatus;
        localStorage.setItem('bookings', JSON.stringify(bookings));
        return true;
    }
    return false;
}

function deleteBooking(bookingId) {
    let bookings = getBookings();
    bookings = bookings.filter(b => b.bookingId !== bookingId);
    localStorage.setItem('bookings', JSON.stringify(bookings));
}

// ============================================
// Show Confirmation Modal
// ============================================
function showConfirmationModal(bookingId) {
    const modal = document.getElementById('confirmationModal');
    document.getElementById('bookingReference').textContent = bookingId;
    modal.classList.add('active');
}

// ============================================
// My Bookings Page Functions
// ============================================
function initializeMyBookingsPage() {
    if (!document.getElementById('bookingsList')) return;

    displayBookings('all');
    updateBookingStats();

    // Filter buttons
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            displayBookings(this.dataset.filter);
        });
    });
}

function displayBookings(filter = 'all') {
    const bookings = getBookings();
    const bookingsList = document.getElementById('bookingsList');
    const emptyState = document.getElementById('emptyState');

    if (!bookingsList) return;

    let filteredBookings = bookings;
    
    if (filter !== 'all') {
        filteredBookings = bookings.filter(b => b.status === filter);
    }

    // Sort by date (newest first)
    filteredBookings.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

    if (filteredBookings.length === 0) {
        bookingsList.innerHTML = '';
        emptyState.style.display = 'block';
        return;
    }

    emptyState.style.display = 'none';
    bookingsList.innerHTML = '';

    filteredBookings.forEach(booking => {
        const bookingCard = createBookingCard(booking);
        bookingsList.appendChild(bookingCard);
    });
}

function createBookingCard(booking) {
    const card = document.createElement('div');
    card.className = 'booking-card';
    
    const statusClass = `status-${booking.status}`;
    const vehicleInfo = VEHICLE_DATA[booking.vehicleType];
    
    const travelDate = new Date(booking.travelDate).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });

    const specialBadges = [];
    if (booking.isPWD) specialBadges.push('<span class="tag"><i class="fas fa-wheelchair"></i> PWD</span>');
    if (booking.isSenior) specialBadges.push('<span class="tag"><i class="fas fa-user-clock"></i> Senior</span>');

    card.innerHTML = `
        <div class="booking-header">
            <div>
                <div class="booking-id">Booking #${booking.bookingId}</div>
                <small style="color: #6b7280;">Booked on ${new Date(booking.timestamp).toLocaleString()}</small>
            </div>
            <div class="booking-status ${statusClass}">
                ${booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}
            </div>
        </div>

        <div class="booking-details">
            <div>
                <div class="booking-detail-item">
                    <i class="fas ${vehicleInfo.icon}"></i>
                    <div>
                        <div class="booking-detail-label">Vehicle</div>
                        <div class="booking-detail-value">${vehicleInfo.name}</div>
                    </div>
                </div>
            </div>
            <div>
                <div class="booking-detail-item">
                    <i class="fas fa-users"></i>
                    <div>
                        <div class="booking-detail-label">Passengers</div>
                        <div class="booking-detail-value">${booking.numPassengers} person(s)</div>
                    </div>
                </div>
            </div>
            <div>
                <div class="booking-detail-item">
                    <i class="fas fa-calendar"></i>
                    <div>
                        <div class="booking-detail-label">Travel Date</div>
                        <div class="booking-detail-value">${travelDate}</div>
                    </div>
                </div>
            </div>
            <div>
                <div class="booking-detail-item">
                    <i class="fas fa-clock"></i>
                    <div>
                        <div class="booking-detail-label">Pickup Time</div>
                        <div class="booking-detail-value">${booking.travelTime}</div>
                    </div>
                </div>
            </div>
            <div>
                <div class="booking-detail-item">
                    <i class="fas fa-map-marker-alt"></i>
                    <div>
                        <div class="booking-detail-label">From</div>
                        <div class="booking-detail-value">${booking.pickupLocation}</div>
                    </div>
                </div>
            </div>
            <div>
                <div class="booking-detail-item">
                    <i class="fas fa-map-marked-alt"></i>
                    <div>
                        <div class="booking-detail-label">To</div>
                        <div class="booking-detail-value">${booking.primaryDestination}</div>
                    </div>
                </div>
            </div>
        </div>

        ${specialBadges.length > 0 ? `
            <div style="margin-top: 1rem; display: flex; gap: 0.5rem; flex-wrap: wrap;">
                ${specialBadges.join('')}
            </div>
        ` : ''}

        <div style="margin-top: 1rem; padding-top: 1rem; border-top: 2px solid #e5e7eb;">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem;">
                <span style="font-size: 1rem; color: #6b7280;">Total Fare:</span>
                <span style="font-size: 1.5rem; font-weight: 700; color: #2563eb;">${booking.totalFare}</span>
            </div>

            <div class="booking-actions">
                <button onclick="viewBookingDetails('${booking.bookingId}')" class="btn btn-outline btn-small">
                    <i class="fas fa-info-circle"></i> View Details
                </button>
                ${booking.status !== 'cancelled' ? `
                    <button onclick="showCancelModal('${booking.bookingId}')" class="btn btn-outline btn-small" style="color: #ef4444; border-color: #ef4444;">
                        <i class="fas fa-times-circle"></i> Cancel
                    </button>
                ` : ''}
                <button onclick="deleteBookingConfirm('${booking.bookingId}')" class="btn btn-outline btn-small" style="color: #6b7280; border-color: #d1d5db;">
                    <i class="fas fa-trash"></i> Delete
                </button>
            </div>
        </div>
    `;

    return card;
}

function updateBookingStats() {
    const bookings = getBookings();
    
    const totalBookings = bookings.length;
    const pendingBookings = bookings.filter(b => b.status === 'pending').length;
    
    // Count upcoming trips (confirmed bookings with future dates)
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const upcomingBookings = bookings.filter(b => {
        if (b.status !== 'confirmed') return false;
        const travelDate = new Date(b.travelDate);
        return travelDate >= today;
    }).length;

    document.getElementById('totalBookings').textContent = totalBookings;
    document.getElementById('pendingBookings').textContent = pendingBookings;
    document.getElementById('upcomingBookings').textContent = upcomingBookings;
}

// ============================================
// View Booking Details
// ============================================
function viewBookingDetails(bookingId) {
    const bookings = getBookings();
    const booking = bookings.find(b => b.bookingId === bookingId);
    
    if (!booking) return;

    const modal = document.getElementById('detailsModal');
    const detailsContainer = document.getElementById('modalBookingDetails');
    
    const vehicleInfo = VEHICLE_DATA[booking.vehicleType];
    const travelDate = new Date(booking.travelDate).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        weekday: 'long'
    });

    let additionalDestsHTML = '';
    if (booking.additionalDestinations && booking.additionalDestinations.length > 0) {
        additionalDestsHTML = `
            <div class="form-section">
                <h3><i class="fas fa-map-pin"></i> Additional Stops</h3>
                <ul style="list-style: none; padding: 0;">
                    ${booking.additionalDestinations.map((dest, index) => `
                        <li style="padding: 0.5rem; background: #f9fafb; margin-bottom: 0.5rem; border-radius: 0.5rem;">
                            <i class="fas fa-location-dot" style="color: #2563eb;"></i> Stop ${index + 2}: ${dest}
                        </li>
                    `).join('')}
                </ul>
            </div>
        `;
    }

    let specialAccommodationsHTML = '';
    if (booking.isPWD || booking.isSenior || booking.needsAssistance) {
        specialAccommodationsHTML = `
            <div class="form-section">
                <h3><i class="fas fa-star"></i> Special Accommodations</h3>
                <div style="display: flex; flex-direction: column; gap: 0.5rem;">
                    ${booking.isPWD ? '<span class="tag" style="width: fit-content;"><i class="fas fa-wheelchair"></i> PWD Passenger</span>' : ''}
                    ${booking.isSenior ? '<span class="tag" style="width: fit-content;"><i class="fas fa-user-clock"></i> Senior Citizen</span>' : ''}
                    ${booking.needsAssistance ? '<span class="tag" style="width: fit-content;"><i class="fas fa-hands-helping"></i> Requires Assistance</span>' : ''}
                </div>
                ${booking.specialNeedsText ? `<p style="margin-top: 1rem; padding: 1rem; background: #f9fafb; border-radius: 0.5rem;">${booking.specialNeedsText}</p>` : ''}
            </div>
        `;
    }

    detailsContainer.innerHTML = `
        <div class="form-section">
            <h3><i class="fas fa-receipt"></i> Booking Information</h3>
            <p><strong>Booking ID:</strong> ${booking.bookingId}</p>
            <p><strong>Status:</strong> <span class="booking-status status-${booking.status}">${booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}</span></p>
            <p><strong>Booking Date:</strong> ${new Date(booking.timestamp).toLocaleString()}</p>
        </div>

        <div class="form-section">
            <h3><i class="fas fa-car"></i> Trip Details</h3>
            <p><strong>Trip Type:</strong> ${booking.tripType === 'one-way' ? 'One-Way' : booking.tripType === 'round-trip' ? 'Round Trip' : 'Multi-Destination Tour'}</p>
            <p><strong>Vehicle:</strong> <i class="fas ${vehicleInfo.icon}"></i> ${vehicleInfo.name}</p>
            <p><strong>Passengers:</strong> ${booking.numPassengers} person(s)</p>
            <p><strong>Luggage:</strong> ${booking.luggage}</p>
        </div>

        <div class="form-section">
            <h3><i class="fas fa-map-marked-alt"></i> Route</h3>
            <p><strong>Pickup Location:</strong> ${booking.pickupLocation}</p>
            <p><strong>Primary Destination:</strong> ${booking.primaryDestination}</p>
        </div>

        ${additionalDestsHTML}

        <div class="form-section">
            <h3><i class="fas fa-calendar"></i> Schedule</h3>
            <p><strong>Travel Date:</strong> ${travelDate}</p>
            <p><strong>Pickup Time:</strong> ${booking.travelTime}</p>
            ${booking.returnDate ? `<p><strong>Return Date:</strong> ${new Date(booking.returnDate).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</p>` : ''}
            ${booking.returnTime ? `<p><strong>Return Time:</strong> ${booking.returnTime}</p>` : ''}
        </div>

        <div class="form-section">
            <h3><i class="fas fa-user"></i> Contact Information</h3>
            <p><strong>Name:</strong> ${booking.fullName}</p>
            <p><strong>Phone:</strong> ${booking.phone}</p>
            ${booking.email ? `<p><strong>Email:</strong> ${booking.email}</p>` : ''}
            ${booking.emergencyContact ? `<p><strong>Emergency Contact:</strong> ${booking.emergencyContact}</p>` : ''}
        </div>

        ${specialAccommodationsHTML}

        ${booking.additionalNotes ? `
            <div class="form-section">
                <h3><i class="fas fa-comment"></i> Additional Notes</h3>
                <p style="padding: 1rem; background: #f9fafb; border-radius: 0.5rem;">${booking.additionalNotes}</p>
            </div>
        ` : ''}

        <div class="form-section">
            <h3><i class="fas fa-money-bill-wave"></i> Fare Details</h3>
            <div style="background: linear-gradient(135deg, #2563eb, #1e40af); color: white; padding: 1.5rem; border-radius: 0.75rem; text-align: center;">
                <p style="font-size: 0.9rem; opacity: 0.9; margin-bottom: 0.5rem;">Total Fare</p>
                <p style="font-size: 2.5rem; font-weight: 700; margin: 0;">${booking.totalFare}</p>
            </div>
        </div>
    `;

    modal.classList.add('active');
}

// ============================================
// Cancel Booking Functions
// ============================================
function showCancelModal(bookingId) {
    bookingToCancel = bookingId;
    document.getElementById('cancelBookingRef').textContent = bookingId;
    document.getElementById('cancelModal').classList.add('active');
}

function confirmCancel() {
    if (bookingToCancel) {
        updateBookingStatus(bookingToCancel, 'cancelled');
        closeModal();
        displayBookings(document.querySelector('.filter-btn.active').dataset.filter);
        updateBookingStats();
        bookingToCancel = null;
    }
}

function deleteBookingConfirm(bookingId) {
    if (confirm(`Are you sure you want to permanently delete booking #${bookingId}? This action cannot be undone.`)) {
        deleteBooking(bookingId);
        displayBookings(document.querySelector('.filter-btn.active').dataset.filter);
        updateBookingStats();
    }
}

// ============================================
// Close Modal
// ============================================
function closeModal() {
    document.querySelectorAll('.modal').forEach(modal => {
        modal.classList.remove('active');
    });
    bookingToCancel = null;
}

// Close modal when clicking outside
window.addEventListener('click', function(event) {
    if (event.target.classList.contains('modal')) {
        closeModal();
    }
});

// ============================================
// Scroll Effects
// ============================================
window.addEventListener('scroll', function() {
    const heroScroll = document.querySelector('.hero-scroll');
    if (heroScroll && window.scrollY > 100) {
        heroScroll.style.opacity = '0';
    } else if (heroScroll) {
        heroScroll.style.opacity = '1';
    }
});

// ============================================
// Image Gallery Functions for Destinations
// ============================================
let currentFeaturedIndex = 0;

// Featured destination image switching
function changeFeaturedImage(direction) {
    const images = document.querySelectorAll('.featured-img');
    const indicators = document.querySelectorAll('.img-indicators .indicator');
    
    if (!images.length) return;
    
    images[currentFeaturedIndex].classList.remove('active');
    indicators[currentFeaturedIndex].classList.remove('active');
    
    currentFeaturedIndex = (currentFeaturedIndex + direction + images.length) % images.length;
    
    images[currentFeaturedIndex].classList.add('active');
    indicators[currentFeaturedIndex].classList.add('active');
}

function setFeaturedImage(index) {
    const images = document.querySelectorAll('.featured-img');
    const indicators = document.querySelectorAll('.img-indicators .indicator');
    
    if (!images.length || index < 0 || index >= images.length) return;
    
    images[currentFeaturedIndex].classList.remove('active');
    indicators[currentFeaturedIndex].classList.remove('active');
    
    currentFeaturedIndex = index;
    
    images[currentFeaturedIndex].classList.add('active');
    indicators[currentFeaturedIndex].classList.add('active');
}

// Individual destination card image switching
function changeDestImage(destId, direction) {
    const images = document.querySelectorAll(`.dest-img[data-dest="${destId}"]`);
    
    if (!images.length) return;
    
    let currentIndex = 0;
    images.forEach((img, index) => {
        if (img.classList.contains('active')) {
            currentIndex = index;
            img.classList.remove('active');
        }
    });
    
    const newIndex = (currentIndex + direction + images.length) % images.length;
    images[newIndex].classList.add('active');
}

// Auto-rotate featured image every 5 seconds
setInterval(() => {
    if (document.querySelector('.featured-img')) {
        changeFeaturedImage(1);
    }
}, 5000);
