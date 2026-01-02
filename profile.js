document.addEventListener('DOMContentLoaded', () => {
  if(typeof emailjs !== 'undefined') {
        emailjs.init("GrTGTOWqza9wVji9n"); 
    } else {
        console.error("EmailJS kütüphanesi yüklenmemiş! HTML dosyasını kontrol et.");
    }
    // -----------------------------------------------------------------------
    // 1. TEMEL TANIMLAMALAR VE GÜVENLİK KONTROLÜ
    // -----------------------------------------------------------------------
    const userInfoDisplay = document.getElementById('userInfoDisplay');
    const contentArea = document.getElementById('account-content-area');
    const sidebarButtons = document.querySelectorAll('#account-sidebar .list-group-item');
    const loggedInUserJson = sessionStorage.getItem('loggedInUser');

    // Kullanıcı giriş yapmamışsa uyarı ver ve durdur
    if (!loggedInUserJson) {
        if (userInfoDisplay) {
            userInfoDisplay.innerHTML = `<div class="alert alert-danger text-center">Bu sayfayı görüntülemek için giriş yapmalısınız. <a href="login.html" class="alert-link">Giriş sayfasına git</a></div>`;
        }
        return;
    }

    // Kullanıcı verisini al (let yaptık ki güncelleyebilelim)
    let user = JSON.parse(loggedInUserJson);


    // -----------------------------------------------------------------------
    // 2. YARDIMCI FONKSİYONLAR
    // -----------------------------------------------------------------------

    // Kullanıcıyı hem SessionStorage (Oturum) hem LocalStorage (Veritabanı) kaydeder
    function saveUserToStorage(updatedUser) {
        // Oturumu güncelle
        sessionStorage.setItem('loggedInUser', JSON.stringify(updatedUser));
        user = updatedUser; 

        // Veritabanını güncelle
        let allUsers = JSON.parse(localStorage.getItem('users')) || [];
        const userIndex = allUsers.findIndex(u => u.email === updatedUser.email);
        
        if (userIndex !== -1) {
            allUsers[userIndex] = updatedUser;
            localStorage.setItem('users', JSON.stringify(allUsers));
        }
    }

    // Randevuları çeker
    function getAppointments(email) {
        const apps = localStorage.getItem('userAppointments');
        if (!apps) return [];
        const allAppointments = JSON.parse(apps);
        return allAppointments.filter(app => app.userId === email);
    }

    // Randevu tablosunu oluşturur (HTML)
    function loadAppointments() {
        const userAppointments = getAppointments(user.email);
        
        // Tabloyu oluştur
        const appointmentListHTML = userAppointments.length > 0
            ? `
            <div class="table-responsive">
                <table class="table table-bordered table-hover">
                    <thead class="bg-primary text-white">
                        <tr>
                            <th>Tarih</th>
                            <th>Saat</th>
                            <th>Avukat</th>
                            <th>Konu</th>
                            <th>Durum</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${userAppointments.map(app => `
                            <tr>
                                <td>${app.date}</td>
                                <td>${app.time}</td>
                                <td>${app.lawyer.split('(')[0]}</td>
                                <td>${app.area}</td>
                                <td><span class="badge badge-warning">Aktif</span></td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>`
            : `<div class="alert alert-info text-center">Henüz planlanmış bir randevunuz bulunmamaktadır.</div>`;

        // Ekrana bas
        userInfoDisplay.innerHTML = `
            <h2 class="mt-4 mb-4 text-primary"><i class="fa fa-calendar-check mr-2"></i> Randevularım (${userAppointments.length})</h2>
            ${appointmentListHTML}
            <div class="alert alert-warning mt-4">
                <a href="randevu-al.html" class="alert-link">Yeni Randevu Oluşturmak için Tıklayın.</a>
            </div>
        `;
    }


    // -----------------------------------------------------------------------
    // 3. SEKMELERİ YÖNETEN ANA FONKSİYON (TÜM SAYFALAR BURADA)
    // -----------------------------------------------------------------------
    function switchAccountTab(target) {
        // Sol menüdeki aktif rengi güncelle
        if(!target) return;

        // Buton rengini ayarla
        sidebarButtons.forEach(btn => btn.classList.remove('active'));
        const activeBtn = document.querySelector(`[data-target="${target}"]`);
        if (activeBtn) activeBtn.classList.add('active');

        // Kutuları gizle/göster (Null check eklendi - Hata 2 Çözümü)
        if(userInfoDisplay) userInfoDisplay.style.display = 'none';
        if(contentArea) contentArea.style.display = 'block';
        sidebarButtons.forEach(btn => btn.classList.remove('active'));
        const clickedBtn = document.querySelector(`[data-target="${target}"]`);
        if (clickedBtn) clickedBtn.classList.add('active');

        // Ekranı temizle (Varsayılan olarak içerik alanını göster, randevu alanını gizle)
       // userInfoDisplay.style.display = 'none';
        //contentArea.style.display = 'block';

        // --- 3.1. DASHBOARD ---
        if (target === 'dashboard') {
            contentArea.innerHTML = `
                <div class="text-center py-5">
                    <h3 class="text-primary">Hoşgeldiniz, ${user.name}</h3>
                    <p class="lead">Hesap özetiniz ve son aktiviteleriniz burada görüntülenecektir.</p>
                    <div class="alert alert-info">Dashboard modülü yapım aşamasındadır.</div>
                </div>`;
        }
        
        // --- 3.2. PROFİL ---
        else if (target === 'profil') {
            contentArea.innerHTML = `
                <div class="p-2">
                    <h3 class="text-primary border-bottom pb-2 mb-4">Profil Bilgileri</h3>
                    <div class="form-group">
                        <label class="font-weight-bold">Ad Soyad</label>
                        <input type="text" id="profileName" class="form-control" value="${user.name || ''}" placeholder="Adınızı giriniz">
                    </div>
                    <div class="form-group">
                        <label class="font-weight-bold">Telefon Numarası</label>
                        <input type="text" id="profilePhone" class="form-control" value="${user.phone || ''}" placeholder="05xx xxx xx xx">
                    </div>
                    <div class="form-group">
                        <label class="font-weight-bold">E-posta (Değiştirilemez)</label>
                        <input type="text" class="form-control" value="${user.email}" disabled>
                    </div>
                    <button id="updateProfileBtn" class="btn btn-primary px-4 py-2 mt-3 shadow-sm">Bilgileri Güncelle</button>
                    <div id="profileUpdateMessage" class="mt-3"></div>
                </div>
            `;
        }

        // --- 3.3. E-POSTA ---
        else if (target === 'email') {
            contentArea.innerHTML = `
                <div class="p-2">
                    <h3 class="text-primary border-bottom pb-2 mb-4">E-posta İşlemleri</h3>
                    <div class="alert alert-warning">E-posta değiştirme özelliği güvenlik nedeniyle şu an kapalıdır.</div>
                    <div class="form-group">
                        <label>Mevcut E-posta</label>
                        <input type="text" class="form-control" value="${user.email}" disabled>
                    </div>
                </div>`;
        }

        // --- 3.4. ŞİFRE ---
        else if (target === 'sifre') {
            contentArea.innerHTML = `
                <div class="p-2">
                    <h3 class="text-primary border-bottom pb-2 mb-4">Şifre Değiştir</h3>
                    <div class="form-group"><label>Mevcut Şifre</label><input type="password" class="form-control"></div>
                    <div class="form-group"><label>Yeni Şifre</label><input type="password" class="form-control"></div>
                    <div class="form-group"><label>Yeni Şifre (Tekrar)</label><input type="password" class="form-control"></div>
                    <button class="btn btn-primary mt-3">Şifreyi Güncelle</button>
                    <div class="alert alert-info mt-3">Bu özellik bir sonraki güncellemede aktif olacaktır.</div>
                </div>`;
        }

        // --- 3.5. İKİ FAKTÖRLÜ DOĞRULAMA (2FA) - (BURASI ÖNEMLİ) ---
        else if (target === '2fa') {
            const isEnabled = user.twoFactorEnabled === true;
            contentArea.innerHTML = `
                <h3>İki Faktörlü Doğrulama (2FA)</h3>
                <div class="card p-3 mb-3">
                    <div class="d-flex justify-content-between align-items-center">
                        <h5 class="mb-0">Durum: <span class="${isEnabled ? 'text-success' : 'text-danger'}">${isEnabled ? 'AKTİF' : 'PASİF'}</span></h5>
                        <label class="toggle-2fa">
                            <input type="checkbox" id="twoFactorToggle" ${isEnabled ? 'checked' : ''}>
                            <span class="toggle-slider" style="display:inline-block; width:40px; height:20px; background:${isEnabled ? 'green' : '#ccc'}; border-radius:10px; cursor:pointer;"></span>
                        </label>
                    </div>
                </div>

                <div id="verifyArea" style="display:none;" class="alert alert-warning">
                    <h6>Doğrulama Kodu Gönderildi!</h6>
                    <p>Lütfen ${user.email} adresini kontrol edin.</p>
                    <input type="text" id="verifyInput" class="form-control mb-2" placeholder="Gelen Kodu Girin">
                    <button id="confirm2FACodeBtn" class="btn btn-dark">Onayla</button>
                </div>
                <div id="2faMessage"></div>
            `;
        }
        // --- DİĞERLERİ ---
        else {
            contentArea.innerHTML = `<div class="alert alert-secondary">Bu özellik yapım aşamasında.</div>`;
        }
    }

    // -----------------------------------------------------------------------
    // OLAY DİNLEYİCİLERİ (EN ÖNEMLİ KISIM)
    // Event Delegation Kullanıyoruz - Sayfadaki tüm tıklamaları dinler
    // -----------------------------------------------------------------------
    
    document.body.addEventListener('click', function(e) {
        // 1. Profil Güncelleme Butonu
        if(e.target && e.target.id === 'updateProfileBtn') {
            user.name = document.getElementById('profileName').value;
            user.phone = document.getElementById('profilePhone').value;
            saveUserToStorage(user);
            document.getElementById('profileUpdateMessage').innerHTML = '<span class="text-success">Güncellendi!</span>';
        }

        // 2. 2FA Doğrulama Butonu (Kodu girdikten sonra basılan)
        if(e.target && e.target.id === 'confirm2FACodeBtn') {
            const inputVal = document.getElementById('verifyInput').value;
            // Kod butonun dataset'inde saklı (aşağıda göreceksin)
            const realCode = e.target.getAttribute('data-real-code');

            if(inputVal === realCode) {
                user.twoFactorEnabled = true;
                saveUserToStorage(user);
                switchAccountTab('2fa'); // Sayfayı yenile ki yeşil olsun
                alert("2FA Başarıyla Açıldı!");
            } else {
                alert("Hatalı kod!");
            }
        }
    });

    // 3. 2FA SWITCH DEĞİŞİMİ (Tıklama değil Change olayı)
    document.body.addEventListener('change', function(e) {
        if(e.target && e.target.id === 'twoFactorToggle') {
            const toggle = e.target;
            const msgBox = document.getElementById('2faMessage');
            const verifyArea = document.getElementById('verifyArea');

            if(toggle.checked) {
                // AÇMAYA ÇALIŞIYOR
                toggle.checked = false; // Geri kapat (onaylayana kadar)
                
                msgBox.innerHTML = 'Mail gönderiliyor... Lütfen bekleyin.';
                const code = Math.floor(100000 + Math.random() * 900000);

                // --- EMAIL JS AYARLARI ---
                const serviceID = "service_pcfqmla";
                const templateID = "template_9xh12fp";

                const params = {
                    to_name: user.name,
                    to_email: user.email,
                    code: code
                };

                emailjs.send(serviceID, templateID, params)
                .then(() => {
                    msgBox.innerHTML = '';
                    verifyArea.style.display = 'block'; // Kutuyu aç
                    // Doğru kodu butonun içine gizliyoruz ki sonra kontrol edelim
                    document.getElementById('confirm2FACodeBtn').setAttribute('data-real-code', code);
                    alert("Kod Gönderildi!");
                })
                .catch((err) => {
                    console.error("Mail Hatası:", err);
                    msgBox.innerHTML = '<span class="text-danger">Mail gönderilemedi. ID\'leri kontrol et. (Konsola bak)</span>';
                    toggle.checked = false;
                    // Test için kodu konsola yazalım
                    console.log("TEST KODU:", code);
                });

            } else {
                // KAPATMAYA ÇALIŞIYOR
                if(confirm("2FA'yı kapatmak istiyor musunuz?")) {
                    user.twoFactorEnabled = false;
                    saveUserToStorage(user);
                    switchAccountTab('2fa'); // Yenile
                } else {
                    toggle.checked = true; // Vazgeçti
                }
            }
        }
    
        // --- 3.6. KİŞİSEL VERİLER ---
        else if (target === 'kisisel-veriler') {
            contentArea.innerHTML = `
                <div class="text-center py-5">
                    <h3 class="text-primary">Kişisel Veriler</h3>
                    <p>KVKK kapsamında verilerinizi buradan indirebilirsiniz.</p>
                    <button class="btn btn-outline-primary"><i class="fas fa-download"></i> Verilerimi İndir</button>
                </div>`;
        }

        // --- 3.7. RANDEVULARIM ---
        else if (target === 'randevularim') {
            userInfoDisplay.style.display = 'block';
            contentArea.style.display = 'none';
            loadAppointments();
        }

        // --- 3.8. DİĞERLERİ (Harici Girişler, Geçmiş, Bildirimler vb.) ---
        else {
            contentArea.innerHTML = `
                <div class="text-center py-5">
                    <h3 class="text-primary text-uppercase">${target.replace('-', ' ')} İŞLEMLERİ</h3>
                    <div class="alert alert-info mt-3">
                        Bu özellik yapım aşamasındadır.
                    </div>
                </div>`;
        }
    });


    // -----------------------------------------------------------------------
    // 4. OLAY DİNLEYİCİLERİ (EVENTS)
    // -----------------------------------------------------------------------

    // Sidebar Menü Tıklamaları
    sidebarButtons.forEach(button => {
        button.addEventListener('click', (e) => {
            // Eğer çıkış butonuna basıldıysa (HTML'de onclick tanımlı) karışma
            if(button.hasAttribute('onclick')) return;

            e.preventDefault();
            const target = button.getAttribute('data-target');
            switchAccountTab(target);
        });
    });

    // Varsayılan olarak Profil sekmesini aç
    switchAccountTab('profil');


    // Profil Bilgilerini Güncelleme (Body üzerinden dinleme - Event Delegation)
    document.body.addEventListener('click', function (e) {
        if (e.target && e.target.id === 'updateProfileBtn') {
            const newName = document.getElementById('profileName').value.trim();
            const newPhone = document.getElementById('profilePhone').value.trim();
            const messageArea = document.getElementById('profileUpdateMessage');

            if (!newName) {
                messageArea.innerHTML = `<div class="alert alert-danger">Ad Soyad alanı boş bırakılamaz!</div>`;
                return;
            }

            // Veriyi güncelle ve kaydet
            user.name = newName;
            user.phone = newPhone;
            saveUserToStorage(user);

            messageArea.innerHTML = `<div class="alert alert-success">✅ Bilgileriniz başarıyla güncellendi!</div>`;
            setTimeout(() => { messageArea.innerHTML = ""; }, 3000);
        }
    });

});