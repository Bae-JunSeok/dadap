import React from 'react';

const DebugPanel: React.FC = () => {
  const dumpLiked = async () => {
    try {
      const m = await import('../../utils/myPageStore');
      const liked = m.getLikedPosts ? m.getLikedPosts() : [];
      console.group('[DebugPanel] Liked Posts');
      console.log(liked);
      console.groupEnd();
      alert('Liked posts dumped to console');
    } catch (e) {
      console.error('failed to dump liked posts', e);
      alert('Failed to dump liked posts (see console)');
    }
  };

  const dumpSavedBoards = async () => {
    try {
      const m = await import('../../utils/myPageStore');
      const saved = m.getSavedBoards ? m.getSavedBoards() : [];
      console.group('[DebugPanel] Saved Boards (scraps)');
      console.log(saved);
      console.groupEnd();
      alert('Saved boards dumped to console');
    } catch (e) {
      console.error('failed to dump saved boards', e);
      alert('Failed to dump saved boards (see console)');
    }
  };

  const dumpLocalStorage = () => {
    try {
      console.group('[DebugPanel] localStorage');
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        console.log(key, localStorage.getItem(key || ''));
      }
      console.groupEnd();
      alert('localStorage dumped to console');
    } catch (e) {
      console.error('failed to dump localStorage', e);
      alert('Failed to dump localStorage (see console)');
    }
  };

  const dumpAxios = async () => {
    try {
      const m = await import('../../api/axiosInstance');
      console.group('[DebugPanel] axiosInstance defaults');
      // @ts-ignore
      console.log(m.default.defaults);
      console.groupEnd();
      alert('Axios defaults dumped to console');
    } catch (e) {
      console.error('failed to dump axios defaults', e);
      alert('Failed to dump axios defaults (see console)');
    }
  };

  return (
    <div style={{ position: 'fixed', right: 12, bottom: 12, zIndex: 9999 }}>
      <details style={{ background: 'rgba(0,0,0,0.6)', color: 'white', padding: 10, borderRadius: 8, width: 240 }}>
        <summary style={{ cursor: 'pointer', fontWeight: 700 }}>DEBUG</summary>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 8 }}>
          <button onClick={dumpLiked} style={{ padding: '8px 10px', borderRadius: 6, background: '#27272a', color: 'white', border: '1px solid #3f3f46' }}>Dump Liked Posts</button>
          <button onClick={dumpSavedBoards} style={{ padding: '8px 10px', borderRadius: 6, background: '#27272a', color: 'white', border: '1px solid #3f3f46' }}>Dump Saved Boards</button>
          <button onClick={dumpLocalStorage} style={{ padding: '8px 10px', borderRadius: 6, background: '#27272a', color: 'white', border: '1px solid #3f3f46' }}>Dump localStorage</button>
          <button onClick={dumpAxios} style={{ padding: '8px 10px', borderRadius: 6, background: '#27272a', color: 'white', border: '1px solid #3f3f46' }}>Dump axios defaults</button>
        </div>
      </details>
    </div>
  );
};

export default DebugPanel;
