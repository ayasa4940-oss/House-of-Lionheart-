import { supabase } from './supabase.js';

const profileForm = document.getElementById('profileForm');
const nameInput = document.getElementById('gameAccountName');
const urlInput = document.getElementById('gameAccountUrl');
const profileList = document.getElementById('profileList');
const statusMessage = document.getElementById('profileStatus');

async function loadMyProfile() {
  const { data: { user }, error: authError } =
    await supabase.auth.getUser();

  if (authError || !user) {
    statusMessage.textContent = 'Silakan login terlebih dahulu.';
    return;
  }

  const { data, error } = await supabase
    .from('profiles')
    .select('game_account_name, game_account_url, role')
    .eq('id', user.id)
    .single();

  if (error) {
    statusMessage.textContent = error.message;
    return;
  }

  nameInput.value = data.game_account_name || '';
  urlInput.value = data.game_account_url || '';

  document.getElementById('myRole').textContent =
    data.role || 'member';
}

async function loadMemberProfiles() {
  const { data, error } = await supabase.rpc(
    'list_member_game_profiles'
  );

  if (error) {
    profileList.textContent = error.message;
    return;
  }

  profileList.innerHTML = '';

  data.forEach((member) => {
    const item = document.createElement('div');
    item.textContent =
      `${member.game_account_name} | ${member.game_account_url || '-'} | ${member.role || '-'}`;

    profileList.appendChild(item);
  });
}

profileForm.addEventListener('submit', async (event) => {
  event.preventDefault();

  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    statusMessage.textContent = 'Silakan login terlebih dahulu.';
    return;
  }

  const { error } = await supabase
    .from('profiles')
    .update({
      game_account_name: nameInput.value.trim(),
      game_account_url: urlInput.value.trim()
    })
    .eq('id', user.id);

  statusMessage.textContent = error
    ? error.message
    : 'Profil berhasil diperbarui.';
});

loadMyProfile();
loadMemberProfiles();
