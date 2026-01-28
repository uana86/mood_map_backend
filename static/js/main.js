// Mood Map Application
let map;
let currentEmotion = null;
let markers = [];
let allMoods = [];
let moodChart = null;

// Emotion colors mapping
const emotionColors = {
    'Happy': '#FFD700',
    'Sad': '#4169E1',
    'Excited': '#FF8C00',
    'Calm': '#32CD32'
};

// Initialize map
function initMap() {
    map = L.map('map').setView([51.505, -0.09], 2);
    
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors',
        maxZoom: 19
    }).addTo(map);
    
    // Add click handler to map
    map.on('click', function(e) {
        if (currentEmotion) {
            addMoodToMap(e.latlng.lat, e.latlng.lng, currentEmotion);
        } else {
            alert('Please select an emotion first!');
        }
    });
}

// Initialize emotion buttons
function initEmotionButtons() {
    document.querySelectorAll('.emotion-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            // Remove active class from all buttons
            document.querySelectorAll('.emotion-btn').forEach(b => b.classList.remove('active'));
            
            // Add active class to clicked button
            this.classList.add('active');
            
            // Set current emotion
            currentEmotion = this.dataset.emotion;
            document.getElementById('selected-emotion-text').textContent = currentEmotion;
            
            // Store in localStorage
            localStorage.setItem('currentEmotion', currentEmotion);
        });
    });
    
    // Restore from localStorage
    const savedEmotion = localStorage.getItem('currentEmotion');
    if (savedEmotion) {
        const btn = document.querySelector(`[data-emotion="${savedEmotion}"]`);
        if (btn) {
            btn.click();
        }
    }
}

// Initialize filter checkboxes
function initFilters() {
    document.querySelectorAll('.emotion-filter').forEach(checkbox => {
        checkbox.addEventListener('change', function() {
            updateMapMarkers();
        });
    });
}

// Fetch all moods from API
async function fetchMoods() {
    try {
        const response = await fetch('/api/moods');
        const data = await response.json();
        
        if (data.success) {
            allMoods = data.moods;
            updateMapMarkers();
            updateRecentMoods();
            updateChart();
            
            // Store in localStorage
            localStorage.setItem('moods', JSON.stringify(allMoods));
        } else {
            console.error('Error fetching moods:', data.error);
        }
    } catch (error) {
        console.error('Error fetching moods:', error);
    }
}

// Update map markers based on filters
function updateMapMarkers() {
    // Clear existing markers
    markers.forEach(marker => map.removeLayer(marker));
    markers = [];
    
    // Get active filters
    const activeFilters = Array.from(document.querySelectorAll('.emotion-filter:checked'))
        .map(cb => cb.value);
    
    // Add markers for filtered moods
    allMoods.forEach(mood => {
        if (activeFilters.includes(mood.emotion)) {
            addMarkerToMap(mood, false); // false = don't animate (already loaded)
        }
    });
}

// Add marker to map
function addMarkerToMap(mood, animate = true) {
    const marker = L.circleMarker([mood.latitude, mood.longitude], {
        radius: 10,
        fillColor: mood.color,
        color: '#fff',
        weight: 2,
        opacity: 1,
        fillOpacity: 0.8
    }).addTo(map);
    
    // Add popup
    marker.bindPopup(`
        <strong>${mood.emotion}</strong><br>
        ${new Date(mood.timestamp).toLocaleString()}
    `);
    
    // Add animation class if needed
    if (animate) {
        marker.getElement()?.classList.add('animate__animated', 'animate__pulse');
    }
    
    markers.push(marker);
    return marker;
}

// Add new mood to map via API
async function addMoodToMap(lat, lng, emotion) {
    try {
        const response = await fetch('/api/moods', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                emotion: emotion,
                latitude: lat,
                longitude: lng
            })
        });
        
        const data = await response.json();
        
        if (data.success) {
            // Add to allMoods array
            allMoods.unshift(data.mood);
            
            // Update UI
            updateMapMarkers();
            updateRecentMoods();
            updateChart();
            
            // Store in localStorage
            localStorage.setItem('moods', JSON.stringify(allMoods));
            
            // Show success message
            showNotification('Mood added successfully!', 'success');
        } else {
            showNotification('Error: ' + data.error, 'error');
        }
    } catch (error) {
        console.error('Error adding mood:', error);
        showNotification('Error adding mood. Please try again.', 'error');
    }
}

// Update recent moods section
function updateRecentMoods() {
    const container = document.getElementById('recent-moods');
    container.innerHTML = '';
    
    const recentMoods = allMoods.slice(0, 10);
    
    recentMoods.forEach(mood => {
        const col = document.createElement('div');
        col.className = 'col-md-6 col-lg-3 mb-3';
        
        const card = document.createElement('div');
        card.className = 'card h-100';
        card.style.borderLeft = `4px solid ${mood.color}`;
        
        card.innerHTML = `
            <div class="card-body">
                <h6 class="card-title">${mood.emotion}</h6>
                <p class="card-text small text-muted">
                    ${new Date(mood.timestamp).toLocaleString()}
                </p>
                <p class="card-text small">
                    <strong>Location:</strong><br>
                    ${mood.latitude.toFixed(4)}, ${mood.longitude.toFixed(4)}
                </p>
            </div>
        `;
        
        col.appendChild(card);
        container.appendChild(col);
    });
}

// Initialize and update chart
function initChart() {
    const ctx = document.getElementById('moodChart').getContext('2d');
    moodChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: Object.keys(emotionColors),
            datasets: [{
                label: 'Number of Moods',
                data: [0, 0, 0, 0],
                backgroundColor: Object.values(emotionColors),
                borderColor: Object.values(emotionColors),
                borderWidth: 1
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        stepSize: 1
                    }
                }
            },
            plugins: {
                legend: {
                    display: false
                }
            }
        }
    });
}

function updateChart() {
    if (!moodChart) return;
    
    const counts = {
        'Happy': 0,
        'Sad': 0,
        'Excited': 0,
        'Calm': 0
    };
    
    allMoods.forEach(mood => {
        counts[mood.emotion]++;
    });
    
    moodChart.data.datasets[0].data = [
        counts['Happy'],
        counts['Sad'],
        counts['Excited'],
        counts['Calm']
    ];
    moodChart.update();
}

// Show notification
function showNotification(message, type) {
    // Create a simple alert-style notification
    const alertDiv = document.createElement('div');
    alertDiv.className = `alert alert-${type === 'success' ? 'success' : 'danger'} alert-dismissible fade show position-fixed`;
    alertDiv.style.top = '20px';
    alertDiv.style.right = '20px';
    alertDiv.style.zIndex = '9999';
    alertDiv.innerHTML = `
        ${message}
        <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
    `;
    
    document.body.appendChild(alertDiv);
    
    // Auto-remove after 3 seconds
    setTimeout(() => {
        alertDiv.remove();
    }, 3000);
}

// Load moods from localStorage on page load
function loadFromLocalStorage() {
    const savedMoods = localStorage.getItem('moods');
    if (savedMoods) {
        try {
            allMoods = JSON.parse(savedMoods);
            updateMapMarkers();
            updateRecentMoods();
            updateChart();
        } catch (e) {
            console.error('Error loading from localStorage:', e);
        }
    }
}

// Initialize application
document.addEventListener('DOMContentLoaded', function() {
    initMap();
    initEmotionButtons();
    initFilters();
    initChart();
    loadFromLocalStorage();
    fetchMoods();
});
