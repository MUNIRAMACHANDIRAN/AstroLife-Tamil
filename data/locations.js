/**
 * AstroLife - Prefilled Hierarchical Birth Location Database
 * Country -> State/Province -> District/City with exact Latitude, Longitude, and Timezone (UTC offset in hours)
 */
(function (global) {
  'use strict';

  const LOCATIONS_DB = [
    {
      country: 'India',
      countryTa: 'இந்தியா',
      code: 'IN',
      defaultTz: 5.5,
      states: [
        {
          state: 'Tamil Nadu',
          stateTa: 'தமிழ்நாடு',
          districts: [
            { name: 'Chennai', ta: 'சென்னை', lat: 13.0827, lon: 80.2707, tz: 5.5 },
            { name: 'Coimbatore', ta: 'கோயம்புத்தூர்', lat: 11.0168, lon: 76.9558, tz: 5.5 },
            { name: 'Madurai', ta: 'மதுரை', lat: 9.9252, lon: 78.1198, tz: 5.5 },
            { name: 'Tiruchirappalli', ta: 'திருச்சிராப்பள்ளி', lat: 10.7905, lon: 78.7047, tz: 5.5 },
            { name: 'Salem', ta: 'சேலம்', lat: 11.6643, lon: 78.1460, tz: 5.5 },
            { name: 'Tirunelveli', ta: 'திருநெல்வேலி', lat: 8.7139, lon: 77.7567, tz: 5.5 },
            { name: 'Tiruppur', ta: 'திருப்பூர்', lat: 11.1085, lon: 77.3411, tz: 5.5 },
            { name: 'Erode', ta: 'ஈரோடு', lat: 11.3410, lon: 77.7172, tz: 5.5 },
            { name: 'Vellore', ta: 'வேலூர்', lat: 12.9165, lon: 79.1325, tz: 5.5 },
            { name: 'Thoothukudi', ta: 'தூத்துக்குடி', lat: 8.7642, lon: 78.1348, tz: 5.5 },
            { name: 'Thanjavur', ta: 'தஞ்சாவூர்', lat: 10.7870, lon: 79.1378, tz: 5.5 },
            { name: 'Dindigul', ta: 'திண்டுக்கல்', lat: 10.3673, lon: 77.9803, tz: 5.5 },
            { name: 'Kanyakumari (Nagercoil)', ta: 'கன்னியாகுமரி (நாகர்கோவில்)', lat: 8.1833, lon: 77.4119, tz: 5.5 },
            { name: 'Kanchipuram', ta: 'காஞ்சிபுரம்', lat: 12.8342, lon: 79.7036, tz: 5.5 },
            { name: 'Chengalpattu', ta: 'செங்கல்பட்டு', lat: 12.6921, lon: 79.9760, tz: 5.5 },
            { name: 'Tiruvallur', ta: 'திருவள்ளூர்', lat: 13.1438, lon: 79.9089, tz: 5.5 },
            { name: 'Cuddalore', ta: 'கடலூர்', lat: 11.7480, lon: 79.7714, tz: 5.5 },
            { name: 'Villupuram', ta: 'விழுப்புரம்', lat: 11.9401, lon: 79.4861, tz: 5.5 },
            { name: 'Kallakurichi', ta: 'கள்ளக்குறிச்சி', lat: 11.7384, lon: 78.9639, tz: 5.5 },
            { name: 'Tiruvannamalai', ta: 'திருவண்ணாமலை', lat: 12.2253, lon: 79.0747, tz: 5.5 },
            { name: 'Ranipet', ta: 'ராணிப்பேட்டை', lat: 12.9279, lon: 79.3330, tz: 5.5 },
            { name: 'Tirupathur', ta: 'திருப்பத்தூர்', lat: 12.4950, lon: 78.5678, tz: 5.5 },
            { name: 'Krishnagiri', ta: 'கிருஷ்ணகிரி', lat: 12.5186, lon: 78.2137, tz: 5.5 },
            { name: 'Dharmapuri', ta: 'தர்மபுரி', lat: 12.1211, lon: 78.1582, tz: 5.5 },
            { name: 'Namakkal', ta: 'நாமக்கல்', lat: 11.2189, lon: 78.1674, tz: 5.5 },
            { name: 'Karur', ta: 'கரூர்', lat: 10.9601, lon: 78.0766, tz: 5.5 },
            { name: 'Perambalur', ta: 'பெரம்பலூர்', lat: 11.2324, lon: 78.8802, tz: 5.5 },
            { name: 'Ariyalur', ta: 'அரியலூர்', lat: 11.1401, lon: 79.0786, tz: 5.5 },
            { name: 'Nagapattinam', ta: 'நாகப்பட்டினம்', lat: 10.7672, lon: 79.8449, tz: 5.5 },
            { name: 'Mayiladuthurai', ta: 'மயிலாடுதுறை', lat: 11.1018, lon: 79.6520, tz: 5.5 },
            { name: 'Tiruvarur', ta: 'திருவாரூர்', lat: 10.7725, lon: 79.6368, tz: 5.5 },
            { name: 'Pudukkottai', ta: 'புதுக்கோட்டை', lat: 10.3797, lon: 78.8208, tz: 5.5 },
            { name: 'Sivaganga', ta: 'சிவகங்கை', lat: 9.8433, lon: 78.4809, tz: 5.5 },
            { name: 'Ramanathapuram', ta: 'ராமநாதபுரம்', lat: 9.3639, lon: 78.8395, tz: 5.5 },
            { name: 'Virudhunagar', ta: 'விருதுநகர்', lat: 9.5680, lon: 77.9624, tz: 5.5 },
            { name: 'Theni', ta: 'தேனி', lat: 10.0104, lon: 77.4768, tz: 5.5 },
            { name: 'Tenkasi', ta: 'தென்காசி', lat: 8.9591, lon: 77.3152, tz: 5.5 },
            { name: 'The Nilgiris (Ooty)', ta: 'நீலகிரி (ஊட்டி)', lat: 11.4102, lon: 76.6950, tz: 5.5 },
            { name: 'Hosur', ta: 'ஓசூர்', lat: 12.7409, lon: 77.8253, tz: 5.5 },
            { name: 'Kumbakonam', ta: 'கும்பகோணம்', lat: 10.9617, lon: 79.3881, tz: 5.5 },
            { name: 'Pollachi', ta: 'பொள்ளாச்சி', lat: 10.6609, lon: 77.0048, tz: 5.5 },
            { name: 'Chidambaram', ta: 'சிதம்பரம்', lat: 11.3982, lon: 79.6954, tz: 5.5 },
            { name: 'Palani', ta: 'பழனி', lat: 10.4500, lon: 77.5161, tz: 5.5 },
            { name: 'Karaikudi', ta: 'காரைக்குடி', lat: 10.0735, lon: 78.7732, tz: 5.5 },
            { name: 'Rameswaram', ta: 'ராமேஸ்வரம்', lat: 9.2876, lon: 79.3129, tz: 5.5 },
            { name: 'Tiruchendur', ta: 'திருச்செந்தூர்', lat: 8.4959, lon: 78.1200, tz: 5.5 }
          ]
        },
        {
          state: 'Puducherry',
          stateTa: 'புதுச்சேரி',
          districts: [
            { name: 'Puducherry', ta: 'புதுச்சேரி', lat: 11.9416, lon: 79.8083, tz: 5.5 },
            { name: 'Karaikal', ta: 'காரைக்கால்', lat: 10.9254, lon: 79.8380, tz: 5.5 },
            { name: 'Mahe', ta: 'மாஹே', lat: 11.7011, lon: 75.5349, tz: 5.5 },
            { name: 'Yanam', ta: 'ஏனாம்', lat: 16.7333, lon: 82.2167, tz: 5.5 }
          ]
        },
        {
          state: 'Kerala',
          stateTa: 'கேரளா',
          districts: [
            { name: 'Thiruvananthapuram', ta: 'திருவனந்தபுரம்', lat: 8.5241, lon: 76.9366, tz: 5.5 },
            { name: 'Kochi (Ernakulam)', ta: 'கொச்சி', lat: 9.9312, lon: 76.2673, tz: 5.5 },
            { name: 'Kozhikode', ta: 'கோழிக்கோடு', lat: 11.2588, lon: 75.7804, tz: 5.5 },
            { name: 'Thrissur', ta: 'திருச்சூர்', lat: 10.5276, lon: 76.2144, tz: 5.5 },
            { name: 'Palakkad', ta: 'பாலக்காடு', lat: 10.7867, lon: 76.6548, tz: 5.5 },
            { name: 'Kollam', ta: 'கொல்லம்', lat: 8.8932, lon: 76.6141, tz: 5.5 },
            { name: 'Kannur', ta: 'கண்ணூர்', lat: 11.8745, lon: 75.3704, tz: 5.5 },
            { name: 'Kottayam', ta: 'கோட்டயம்', lat: 9.5916, lon: 76.5222, tz: 5.5 },
            { name: 'Alappuzha', ta: 'ஆலப்புழா', lat: 9.4981, lon: 76.3388, tz: 5.5 },
            { name: 'Malappuram', ta: 'மலப்புரம்', lat: 11.0510, lon: 76.0711, tz: 5.5 },
            { name: 'Idukki', ta: 'இடுக்கி', lat: 9.9189, lon: 77.1025, tz: 5.5 },
            { name: 'Pathanamthitta', ta: 'பத்தனம்திட்டா', lat: 9.2648, lon: 76.7870, tz: 5.5 },
            { name: 'Wayanad', ta: 'வயநாடு', lat: 11.6854, lon: 76.1320, tz: 5.5 },
            { name: 'Kasaragod', ta: 'காசர்கோடு', lat: 12.4996, lon: 74.9869, tz: 5.5 }
          ]
        },
        {
          state: 'Karnataka',
          stateTa: 'கர்நாடகா',
          districts: [
            { name: 'Bengaluru', ta: 'பெங்களூரு', lat: 12.9716, lon: 77.5946, tz: 5.5 },
            { name: 'Mysuru', ta: 'மைசூரு', lat: 12.2958, lon: 76.6394, tz: 5.5 },
            { name: 'Mangaluru', ta: 'மங்களூரு', lat: 12.9141, lon: 74.8560, tz: 5.5 },
            { name: 'Hubballi-Dharwad', ta: 'ஹுப்பள்ளி-தார்வாட்', lat: 15.3647, lon: 75.1240, tz: 5.5 },
            { name: 'Belagavi', ta: 'பெலகாவி', lat: 15.8497, lon: 74.4977, tz: 5.5 },
            { name: 'Udupi', ta: 'உடுப்பி', lat: 13.3409, lon: 74.7421, tz: 5.5 },
            { name: 'Shivamogga', ta: 'சிவமொக்கா', lat: 13.9299, lon: 75.5681, tz: 5.5 },
            { name: 'Tumakuru', ta: 'தும்கூர்', lat: 13.3379, lon: 77.1173, tz: 5.5 },
            { name: 'Ballari', ta: 'பல்லாரி', lat: 15.1394, lon: 76.9214, tz: 5.5 }
          ]
        },
        {
          state: 'Andhra Pradesh',
          stateTa: 'ஆந்திரப் பிரதேசம்',
          districts: [
            { name: 'Tirupati', ta: 'திருப்பதி', lat: 13.6288, lon: 79.4192, tz: 5.5 },
            { name: 'Vijayawada', ta: 'விஜயவாடா', lat: 16.5062, lon: 80.6480, tz: 5.5 },
            { name: 'Visakhapatnam', ta: 'விசாகப்பட்டினம்', lat: 17.6868, lon: 83.2185, tz: 5.5 },
            { name: 'Guntur', ta: 'குண்டூர்', lat: 16.3067, lon: 80.4365, tz: 5.5 },
            { name: 'Nellore', ta: 'நெல்லூர்', lat: 14.4426, lon: 79.9865, tz: 5.5 },
            { name: 'Chittoor', ta: 'சித்தூர்', lat: 13.2172, lon: 79.1003, tz: 5.5 },
            { name: 'Kurnool', ta: 'கர்னூல்', lat: 15.8281, lon: 78.0373, tz: 5.5 },
            { name: 'Rajahmundry', ta: 'ராஜமுந்திரி', lat: 17.0005, lon: 81.8040, tz: 5.5 }
          ]
        },
        {
          state: 'Telangana',
          stateTa: 'தெலுங்கானா',
          districts: [
            { name: 'Hyderabad', ta: 'ஹைதராபாத்', lat: 17.3850, lon: 78.4867, tz: 5.5 },
            { name: 'Warangal', ta: 'வாரங்கல்', lat: 17.9689, lon: 79.5941, tz: 5.5 },
            { name: 'Nizamabad', ta: 'நிஜாமாபாத்', lat: 18.6725, lon: 78.0941, tz: 5.5 },
            { name: 'Karimnagar', ta: 'கரீம்நகர்', lat: 18.4386, lon: 79.1288, tz: 5.5 }
          ]
        },
        {
          state: 'Maharashtra',
          stateTa: 'மகாராஷ்டிரா',
          districts: [
            { name: 'Mumbai', ta: 'மும்பை', lat: 19.0760, lon: 72.8777, tz: 5.5 },
            { name: 'Pune', ta: 'புனே', lat: 18.5204, lon: 73.8567, tz: 5.5 },
            { name: 'Nagpur', ta: 'நாக்பூர்', lat: 21.1458, lon: 79.0882, tz: 5.5 },
            { name: 'Nashik', ta: 'நாசிக்', lat: 19.9975, lon: 73.7898, tz: 5.5 },
            { name: 'Thane', ta: 'தானே', lat: 19.2183, lon: 72.9781, tz: 5.5 }
          ]
        },
        {
          state: 'Delhi NCR',
          stateTa: 'டெல்லி',
          districts: [
            { name: 'New Delhi', ta: 'புது டெல்லி', lat: 28.6139, lon: 77.2090, tz: 5.5 },
            { name: 'Gurugram', ta: 'குருகிராம்', lat: 28.4595, lon: 77.0266, tz: 5.5 },
            { name: 'Noida', ta: 'நொய்டா', lat: 28.5355, lon: 77.3910, tz: 5.5 }
          ]
        },
        {
          state: 'West Bengal',
          stateTa: 'மேற்கு வங்காளம்',
          districts: [
            { name: 'Kolkata', ta: 'கொல்கத்தா', lat: 22.5726, lon: 88.3639, tz: 5.5 },
            { name: 'Siliguri', ta: 'சிலிகுரி', lat: 26.7271, lon: 88.3953, tz: 5.5 }
          ]
        },
        {
          state: 'Gujarat',
          stateTa: 'குஜராத்',
          districts: [
            { name: 'Ahmedabad', ta: 'அகமதாபாத்', lat: 23.0225, lon: 72.5714, tz: 5.5 },
            { name: 'Surat', ta: 'சூரத்', lat: 21.1702, lon: 72.8311, tz: 5.5 },
            { name: 'Vadodara', ta: 'வதோதரா', lat: 22.3072, lon: 73.1812, tz: 5.5 }
          ]
        },
        {
          state: 'Uttar Pradesh',
          stateTa: 'உத்தரப் பிரதேசம்',
          districts: [
            { name: 'Lucknow', ta: 'லக்னோ', lat: 26.8467, lon: 80.9462, tz: 5.5 },
            { name: 'Varanasi (Kashi)', ta: 'வாரணாசி (காசி)', lat: 25.3176, lon: 82.9739, tz: 5.5 },
            { name: 'Ayodhya', ta: 'அயோத்தி', lat: 26.7922, lon: 82.1998, tz: 5.5 },
            { name: 'Prayagraj', ta: 'பிரயாக்ராஜ்', lat: 25.4358, lon: 81.8463, tz: 5.5 }
          ]
        },
        {
          state: 'Rajasthan',
          stateTa: 'ராஜஸ்தான்',
          districts: [
            { name: 'Jaipur', ta: 'ஜெய்ப்பூர்', lat: 26.9124, lon: 75.7873, tz: 5.5 },
            { name: 'Udaipur', ta: 'உதய்பூர்', lat: 24.5854, lon: 73.7125, tz: 5.5 }
          ]
        },
        {
          state: 'Odisha',
          stateTa: 'ஒடிசா',
          districts: [
            { name: 'Bhubaneswar', ta: 'புவனேஸ்வர்', lat: 20.2961, lon: 85.8245, tz: 5.5 },
            { name: 'Puri', ta: 'பூரி', lat: 19.8135, lon: 85.8312, tz: 5.5 }
          ]
        },
        {
          state: 'Punjab & Chandigarh',
          stateTa: 'பஞ்சாப் & சண்டிகர்',
          districts: [
            { name: 'Chandigarh', ta: 'சண்டிகர்', lat: 30.7333, lon: 76.7794, tz: 5.5 },
            { name: 'Amritsar', ta: 'அமிர்தசரஸ்', lat: 31.6340, lon: 74.8723, tz: 5.5 }
          ]
        },
        {
          state: 'Assam',
          stateTa: 'அசாம்',
          districts: [
            { name: 'Guwahati', ta: 'குவஹாத்தி', lat: 26.1445, lon: 91.7362, tz: 5.5 }
          ]
        },
        {
          state: 'Goa',
          stateTa: 'கோவா',
          districts: [
            { name: 'Panaji', ta: 'பனாஜி', lat: 15.4909, lon: 73.8278, tz: 5.5 }
          ]
        }
      ]
    },
    {
      country: 'Sri Lanka',
      countryTa: 'இலங்கை',
      code: 'LK',
      defaultTz: 5.5,
      states: [
        {
          state: 'Northern Province',
          stateTa: 'வட மாகாணம்',
          districts: [
            { name: 'Jaffna', ta: 'யாழ்ப்பாணம்', lat: 9.6615, lon: 80.0255, tz: 5.5 },
            { name: 'Kilinochchi', ta: 'கிளிநொச்சி', lat: 9.3803, lon: 80.3770, tz: 5.5 },
            { name: 'Vavuniya', ta: 'வவுனியா', lat: 8.7542, lon: 80.4982, tz: 5.5 },
            { name: 'Mannar', ta: 'மன்னார்', lat: 8.9810, lon: 79.9044, tz: 5.5 },
            { name: 'Mullaitivu', ta: 'முல்லைத்தீவு', lat: 9.2671, lon: 80.8142, tz: 5.5 }
          ]
        },
        {
          state: 'Western Province',
          stateTa: 'மேல் மாகாணம்',
          districts: [
            { name: 'Colombo', ta: 'கொழும்பு', lat: 6.9271, lon: 79.8612, tz: 5.5 },
            { name: 'Negombo', ta: 'நீர்கொழும்பு', lat: 7.2008, lon: 79.8737, tz: 5.5 }
          ]
        },
        {
          state: 'Eastern Province',
          stateTa: 'கிழக்கு மாகாணம்',
          districts: [
            { name: 'Trincomalee', ta: 'திருகோணமலை', lat: 8.5874, lon: 81.2152, tz: 5.5 },
            { name: 'Batticaloa', ta: 'மட்டக்களப்பு', lat: 7.7310, lon: 81.6747, tz: 5.5 }
          ]
        },
        {
          state: 'Central & Southern',
          stateTa: 'மத்திய & தென் மாகாணம்',
          districts: [
            { name: 'Kandy', ta: 'கண்டி', lat: 7.2906, lon: 80.6337, tz: 5.5 },
            { name: 'Nuwara Eliya', ta: 'நுவரெலியா', lat: 6.9497, lon: 80.7891, tz: 5.5 },
            { name: 'Galle', ta: 'காலி', lat: 6.0535, lon: 80.2210, tz: 5.5 }
          ]
        }
      ]
    },
    {
      country: 'Malaysia',
      countryTa: 'மலேசியா',
      code: 'MY',
      defaultTz: 8.0,
      states: [
        {
          state: 'Kuala Lumpur & Selangor',
          stateTa: 'கோலாலம்பூர் & சிலாங்கூர்',
          districts: [
            { name: 'Kuala Lumpur', ta: 'கோலாலம்பூர்', lat: 3.1390, lon: 101.6869, tz: 8.0 },
            { name: 'Klang', ta: 'கிள்ளான்', lat: 3.0449, lon: 101.4456, tz: 8.0 },
            { name: 'Shah Alam', ta: 'ஷா ஆலம்', lat: 3.0733, lon: 101.5185, tz: 8.0 },
            { name: 'Petaling Jaya', ta: 'பெட்டாலிங் ஜெயா', lat: 3.1073, lon: 101.6067, tz: 8.0 }
          ]
        },
        {
          state: 'Penang & Perak',
          stateTa: 'பினாங்கு & பேராக்',
          districts: [
            { name: 'George Town (Penang)', ta: 'பினாங்கு', lat: 5.4164, lon: 100.3327, tz: 8.0 },
            { name: 'Ipoh', ta: 'ஈப்போ', lat: 4.5975, lon: 101.0901, tz: 8.0 }
          ]
        },
        {
          state: 'Johor & Melaka',
          stateTa: 'ஜொகூர் & மலாக்கா',
          districts: [
            { name: 'Johor Bahru', ta: 'ஜொகூர் பாரு', lat: 1.4927, lon: 103.7414, tz: 8.0 },
            { name: 'Melaka', ta: 'மலாக்கா', lat: 2.1896, lon: 102.2501, tz: 8.0 },
            { name: 'Seremban', ta: 'சிரம்பான்', lat: 2.7258, lon: 101.9424, tz: 8.0 }
          ]
        }
      ]
    },
    {
      country: 'Singapore',
      countryTa: 'சிங்கப்பூர்',
      code: 'SG',
      defaultTz: 8.0,
      states: [
        {
          state: 'Singapore',
          stateTa: 'சிங்கப்பூர்',
          districts: [
            { name: 'Singapore City', ta: 'சிங்கப்பூர் நகரம்', lat: 1.3521, lon: 103.8198, tz: 8.0 },
            { name: 'Jurong', ta: 'ஜூரோங்', lat: 1.3329, lon: 103.7436, tz: 8.0 },
            { name: 'Tampines', ta: 'தம்பினிஸ்', lat: 1.3496, lon: 103.9568, tz: 8.0 },
            { name: 'Woodlands', ta: 'உட்லண்ட்ஸ்', lat: 1.4382, lon: 103.7890, tz: 8.0 }
          ]
        }
      ]
    },
    {
      country: 'United Arab Emirates',
      countryTa: 'ஐக்கிய அரபு அமீரகம்',
      code: 'AE',
      defaultTz: 4.0,
      states: [
        {
          state: 'Emirates',
          stateTa: 'அமீரகங்கள்',
          districts: [
            { name: 'Dubai', ta: 'துபாய்', lat: 25.2048, lon: 55.2708, tz: 4.0 },
            { name: 'Abu Dhabi', ta: 'அபுதாபி', lat: 24.4539, lon: 54.3773, tz: 4.0 },
            { name: 'Sharjah', ta: 'ஷார்ஜா', lat: 25.3463, lon: 55.4209, tz: 4.0 },
            { name: 'Al Ain', ta: 'அல் அய்ன்', lat: 24.1302, lon: 55.8023, tz: 4.0 }
          ]
        }
      ]
    },
    {
      country: 'United Kingdom',
      countryTa: 'இங்கிலாந்து',
      code: 'GB',
      defaultTz: 0.0,
      states: [
        {
          state: 'England & Scotland',
          stateTa: 'இங்கிலாந்து & ஸ்காட்லாந்து',
          districts: [
            { name: 'London (GMT)', ta: 'லண்டன் (GMT)', lat: 51.5074, lon: -0.1278, tz: 0.0 },
            { name: 'London (BST +1)', ta: 'லண்டன் (BST +1)', lat: 51.5074, lon: -0.1278, tz: 1.0 },
            { name: 'Birmingham (GMT)', ta: 'பர்மிங்காம்', lat: 52.4862, lon: -1.8904, tz: 0.0 },
            { name: 'Manchester (GMT)', ta: 'மான்செஸ்டர்', lat: 53.4808, lon: -2.2426, tz: 0.0 },
            { name: 'Leicester (GMT)', ta: 'லெய்செஸ்டர்', lat: 52.6369, lon: -1.1398, tz: 0.0 },
            { name: 'Edinburgh (GMT)', ta: 'எடின்பரோ', lat: 55.9533, lon: -3.1883, tz: 0.0 }
          ]
        }
      ]
    },
    {
      country: 'United States',
      countryTa: 'அமெரிக்கா',
      code: 'US',
      defaultTz: -5.0,
      states: [
        {
          state: 'East Coast (EST/EDT)',
          stateTa: 'கிழக்கு கடற்கரை',
          districts: [
            { name: 'New York (EST -5)', ta: 'நியூயார்க் (EST)', lat: 40.7128, lon: -74.0060, tz: -5.0 },
            { name: 'New York (EDT -4)', ta: 'நியூயார்க் (EDT)', lat: 40.7128, lon: -74.0060, tz: -4.0 },
            { name: 'New Jersey / Edison (EST -5)', ta: 'நியூ ஜெர்சி', lat: 40.5187, lon: -74.4121, tz: -5.0 },
            { name: 'Atlanta (EST -5)', ta: 'அட்லாண்டா', lat: 33.7490, lon: -84.3880, tz: -5.0 },
            { name: 'Boston (EST -5)', ta: 'பாஸ்டன்', lat: 42.3601, lon: -71.0589, tz: -5.0 }
          ]
        },
        {
          state: 'Central (CST/CDT)',
          stateTa: 'மத்திய மண்டலம்',
          districts: [
            { name: 'Chicago (CST -6)', ta: 'சிகாகோ', lat: 41.8781, lon: -87.6298, tz: -6.0 },
            { name: 'Dallas (CST -6)', ta: 'டல்லாஸ்', lat: 32.7767, lon: -96.7970, tz: -6.0 },
            { name: 'Houston (CST -6)', ta: 'ஹூஸ்டன்', lat: 29.7604, lon: -95.3698, tz: -6.0 }
          ]
        },
        {
          state: 'West Coast (PST/PDT)',
          stateTa: 'மேற்கு கடற்கரை',
          districts: [
            { name: 'San Jose / Bay Area (PST -8)', ta: 'சான் ஜோஸ்', lat: 37.3382, lon: -121.8863, tz: -8.0 },
            { name: 'Los Angeles (PST -8)', ta: 'லாஸ் ஏஞ்சல்ஸ்', lat: 34.0522, lon: -118.2437, tz: -8.0 },
            { name: 'Seattle (PST -8)', ta: 'சியாட்டில்', lat: 47.6062, lon: -122.3321, tz: -8.0 }
          ]
        }
      ]
    },
    {
      country: 'Canada',
      countryTa: 'கனடா',
      code: 'CA',
      defaultTz: -5.0,
      states: [
        {
          state: 'Ontario',
          stateTa: 'ஒன்டாரியோ',
          districts: [
            { name: 'Toronto (EST -5)', ta: 'டொராண்டோ', lat: 43.6532, lon: -79.3832, tz: -5.0 },
            { name: 'Scarborough (EST -5)', ta: 'ஸ்கார்பரோ', lat: 43.7764, lon: -79.2318, tz: -5.0 },
            { name: 'Brampton (EST -5)', ta: 'பிராம்ப்டன்', lat: 43.7315, lon: -79.7624, tz: -5.0 },
            { name: 'Ottawa (EST -5)', ta: 'ஒட்டாவா', lat: 45.4215, lon: -75.6972, tz: -5.0 }
          ]
        },
        {
          state: 'British Columbia & Quebec',
          stateTa: 'பிரிட்டிஷ் கொலம்பியா & கியூபெக்',
          districts: [
            { name: 'Vancouver (PST -8)', ta: 'வான்கூவர்', lat: 49.2827, lon: -123.1207, tz: -8.0 },
            { name: 'Montreal (EST -5)', ta: 'மான்ட்ரியல்', lat: 45.5017, lon: -73.5673, tz: -5.0 }
          ]
        }
      ]
    },
    {
      country: 'Australia',
      countryTa: 'ஆஸ்திரேலியா',
      code: 'AU',
      defaultTz: 10.0,
      states: [
        {
          state: 'NSW & Victoria',
          stateTa: 'சிட்னி & மெல்போர்ன்',
          districts: [
            { name: 'Sydney (AEST +10)', ta: 'சிட்னி', lat: -33.8688, lon: 151.2093, tz: 10.0 },
            { name: 'Melbourne (AEST +10)', ta: 'மெல்போர்ன்', lat: -37.8136, lon: 144.9631, tz: 10.0 },
            { name: 'Brisbane (AEST +10)', ta: 'பிரிஸ்பேன்', lat: -27.4698, lon: 153.0251, tz: 10.0 },
            { name: 'Perth (AWST +8)', ta: 'பெர்த்', lat: -31.9505, lon: 115.8605, tz: 8.0 },
            { name: 'Adelaide (ACST +9.5)', ta: 'அடிலெய்ட்', lat: -34.9285, lon: 138.6007, tz: 9.5 }
          ]
        }
      ]
    },
    {
      country: 'Europe & Gulf Others',
      countryTa: 'ஐரோப்பா & வளைகுடா',
      code: 'OT',
      defaultTz: 1.0,
      states: [
        {
          state: 'Gulf Countries',
          stateTa: 'வளைகுடா நாடுகள்',
          districts: [
            { name: 'Doha (Qatar)', ta: 'தோஹா', lat: 25.2854, lon: 51.5310, tz: 3.0 },
            { name: 'Riyadh (Saudi Arabia)', ta: 'ரியாத்', lat: 24.7136, lon: 46.6753, tz: 3.0 },
            { name: 'Muscat (Oman)', ta: 'மஸ்கட்', lat: 23.5880, lon: 58.3829, tz: 4.0 },
            { name: 'Kuwait City (Kuwait)', ta: 'குவைத்', lat: 29.3759, lon: 47.9774, tz: 3.0 },
            { name: 'Manama (Bahrain)', ta: 'பஹ்ரைன்', lat: 26.2285, lon: 50.5860, tz: 3.0 }
          ]
        },
        {
          state: 'Europe & Indian Ocean',
          stateTa: 'ஐரோப்பா & மொரிஷியஸ்',
          districts: [
            { name: 'Paris (France)', ta: 'பாரிஸ்', lat: 48.8566, lon: 2.3522, tz: 1.0 },
            { name: 'Frankfurt (Germany)', ta: 'பிராங்க்பர்ட்', lat: 50.1109, lon: 8.6821, tz: 1.0 },
            { name: 'Zurich (Switzerland)', ta: 'சூரிச்', lat: 47.3769, lon: 8.5417, tz: 1.0 },
            { name: 'Port Louis (Mauritius)', ta: 'மொரிஷியஸ்', lat: -20.1609, lon: 57.5012, tz: 4.0 },
            { name: 'Durban (South Africa)', ta: 'டர்பன்', lat: -29.8587, lon: 31.0218, tz: 2.0 }
          ]
        }
      ]
    }
  ];

  // Flatten index for instant search
  const FLAT_LOCATIONS = [];
  LOCATIONS_DB.forEach((c) => {
    c.states.forEach((s) => {
      s.districts.forEach((d) => {
        FLAT_LOCATIONS.push({
          country: c.country,
          countryTa: c.countryTa,
          state: s.state,
          stateTa: s.stateTa,
          district: d.name,
          districtTa: d.ta,
          lat: d.lat,
          lon: d.lon,
          tz: d.tz,
          label: `${d.name}, ${s.state}, ${c.country}`,
          labelTa: `${d.ta}, ${s.stateTa}, ${c.countryTa}`
        });
      });
    });
  });

  global.AstroLocations = {
    LOCATIONS_DB,
    FLAT_LOCATIONS
  };
})(window);
