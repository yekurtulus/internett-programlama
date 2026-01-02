// DOSYA ADI: appointment.js
// GÖREV: Randevu formunu yönetir ve avukatları otomatik listeler.

document.addEventListener('DOMContentLoaded', () => {
    // HTML'deki elemanları seçiyoruz
    const appointmentForm = document.getElementById('appointmentForm');
    const appointmentMessage = document.getElementById('appointmentMessage');
    
    // Oturum açmış kullanıcıyı kontrol et
    const loggedInUserJson = sessionStorage.getItem('loggedInUser');

    // 1. GİRİŞ KONTROLÜ
    // Eğer kullanıcı giriş yapmadıysa formu doldurmasına izin verme
    if (!loggedInUserJson) {
        if (appointmentMessage) {
            appointmentMessage.textContent = "Randevu alabilmek için önce giriş yapmalısınız.";
            appointmentMessage.className = "mt-3 text-center alert alert-danger";
            appointmentMessage.style.display = 'block';
        }
        
        // Formdaki butonları devre dışı bırakalım ki basamasınlar
        if (appointmentForm) {
            const inputs = appointmentForm.querySelectorAll('input, select, button');
            inputs.forEach(input => input.disabled = true);
        }
        
        // 2 saniye sonra giriş sayfasına yönlendir (İsteğe bağlı)
        // setTimeout(() => window.location.href = 'login.html', 2000);
        return;
    }

    const user = JSON.parse(loggedInUserJson);

    // 2. KULLANICI BİLGİLERİNİ OTOMATİK DOLDUR
    const nameInput = document.getElementById('appointmentName');
    const emailInput = document.getElementById('appointmentEmail');
    
    if (nameInput) nameInput.value = user.name || "";
    if (emailInput) emailInput.value = user.email || "";

    // 3. AVUKATLARI LİSTEYE DOLDUR
    populateAttorneyDropdown();

    // --------------------------------------------------------
    // YARDIMCI FONKSİYONLAR
    // --------------------------------------------------------

    function populateAttorneyDropdown() {
        // HTML'deki <select id="appointmentLawyer"> elemanını buluyoruz
        const selectElement = document.getElementById('appointmentLawyer');
        
        // Eğer bu eleman sayfada yoksa işlemi durdur
        if (!selectElement) {
            console.error("HATA: 'appointmentLawyer' id'li kutu bulunamadı!");
            return;
        }

        // attorney-manager.js içindeki verileri çekmeye çalışıyoruz
        let attorneys = [];
        let specializations = [];

        try {
            // Bu fonksiyonlar diğer JS dosyasından geliyor mu kontrol et
            if (typeof getAttorneys === 'function') {
                attorneys = getAttorneys();
            } else {
                console.warn("getAttorneys fonksiyonu bulunamadı. attorney-manager.js yüklü mü?");
            }

            if (typeof getSubCategories === 'function') {
                specializations = getSubCategories();
            }
        } catch (e) {
            console.error("Veri çekme hatası:", e);
        }

        // Listeyi temizle ve varsayılan seçeneği ekle
        selectElement.innerHTML = '<option value="">Bir Avukat Seçiniz...</option>';

        // Eğer hiç avukat yoksa kullanıcıyı bilgilendir
        if (attorneys.length === 0) {
            const option = document.createElement('option');
            option.text = "Sistemde kayıtlı avukat bulunamadı.";
            selectElement.appendChild(option);
            return;
        }

        // Her avukatı döngüyle ekle
        attorneys.forEach(attorney => {
            // Avukatın uzmanlık ismini bul
            const spec = specializations.find(s => s.id === attorney.specializationId);
            const specName = spec ? spec.name : 'Genel Hukuk';

            const option = document.createElement('option');
            // Value olarak avukatın ismini saklıyoruz
            option.value = attorney.fullName; 
            
            // Görünen Yazı: "Av. Ali Yılmaz (Boşanma Hukuku)"
            option.textContent = `${attorney.fullName} (${specName})`; 
            
            selectElement.appendChild(option);
        });
    }

    function getAppointments() {
        const appsJson = localStorage.getItem('userAppointments');
        return appsJson ? JSON.parse(appsJson) : [];
    }

    function saveAppointments(appointments) {
        localStorage.setItem('userAppointments', JSON.stringify(appointments));
    }

    // --------------------------------------------------------
    // FORM GÖNDERME (KAYDETME) İŞLEMİ
    // --------------------------------------------------------
    if (appointmentForm) {
        appointmentForm.addEventListener('submit', function (e) {
            e.preventDefault(); // Sayfanın yenilenmesini engelle

            const lawyerSelect = document.getElementById('appointmentLawyer');
            const selectedLawyerName = lawyerSelect.value;
            const dateVal = document.getElementById('appointmentDate').value;
            const timeVal = document.getElementById('appointmentTime').value;

            // Basit Doğrulama
            if (!selectedLawyerName || selectedLawyerName === "") {
                showAppMessage("Lütfen listeden bir avukat seçiniz.", "danger");
                return;
            }
            if (!dateVal || !timeVal) {
                showAppMessage("Lütfen tarih ve saat seçiniz.", "danger");
                return;
            }

            // Uzmanlık alanını parantez içinden çekme işlemi
            // Örnek: "Av. Ali (Ceza Hukuku)" -> "Ceza Hukuku" kısmını alır
            const selectedText = lawyerSelect.options[lawyerSelect.selectedIndex].text;
            let area = "Belirtilmemiş";
            
            try {
                const match = selectedText.match(/\(([^)]+)\)/);
                if (match && match[1]) {
                    area = match[1];
                }
            } catch (err) {
                console.log("Uzmanlık alanı alınamadı.");
            }

            // Yeni Randevu Objesi
            const newAppointment = {
                id: Date.now(), // Benzersiz numara
                userId: user.email,
                clientName: user.name,
                date: dateVal,
                time: timeVal,
                lawyer: selectedLawyerName,
                area: area,
                status: 'Bekliyor',
                createdDate: new Date().toLocaleDateString()
            };

            // Önceki randevuları al, yenisini ekle ve kaydet
            let appointments = getAppointments();
            appointments.push(newAppointment);
            saveAppointments(appointments);

            showAppMessage(`✅ Randevunuz başarıyla oluşturuldu! Tarih: ${dateVal} ${timeVal}`, "success");

            // Formu temizle (İsim ve mail kalsın)
            document.getElementById('appointmentDate').value = '';
            document.getElementById('appointmentTime').value = '';
            document.getElementById('appointmentLawyer').value = '';

            // 3 saniye sonra yönlendir
            setTimeout(() => {
                // Burada istersen 'kisisel-bilgiler.html' sayfasına yönlendirebilirsin
                window.location.href = 'index.html'; 
            }, 3000);
        });
    }

    // Mesaj gösterme fonksiyonu
    function showAppMessage(msg, type) {
        if (appointmentMessage) {
            appointmentMessage.textContent = msg;
            appointmentMessage.className = `mt-3 text-center alert alert-${type}`;
            appointmentMessage.style.display = 'block';
            appointmentMessage.classList.remove('d-none'); // Bootstrap d-none sınıfını kaldır
        } else {
            alert(msg);
        }
    }
});