'use client';
export default function LogoutButton(){async function logout(){await fetch('/api/logout',{method:'POST'});location.href='/login'}return <button type="button" onClick={logout}>Sair</button>}
