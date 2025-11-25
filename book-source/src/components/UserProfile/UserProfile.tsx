/**
 * UserProfile Component
 *
 * Displays in the navbar:
 * - Login button when user is not authenticated
 * - User profile dropdown when user is authenticated
 *
 * Features:
 * - Profile picture or avatar initials
 * - User name display
 * - Dropdown menu with:
 *   - Profile link
 *   - Settings
 *   - Logout
 */

import React, { useState, useRef, useEffect } from 'react';
import { useSession, signOut } from '@/lib/auth-client';
import { User, LogIn, LogOut, Settings, ChevronDown } from 'lucide-react';
import styles from './UserProfile.module.css';

export default function UserProfile() {
  const { data: session, isPending } = useSession();
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
      }
    }

    if (isDropdownOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }
  }, [isDropdownOpen]);

  // Handle logout
  const handleLogout = async () => {
    try {
      await signOut();
      setIsDropdownOpen(false);
      // Reload to clear any cached state
      window.location.reload();
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  // Loading state
  if (isPending) {
    return (
      <div className={styles.loadingContainer}>
        <div className={styles.loadingSkeleton}></div>
      </div>
    );
  }

  // Not logged in - show login button
  if (!session?.user) {
    return (
      <a href="/login" className={styles.loginButton}>
        <LogIn size={18} />
        <span>Login</span>
      </a>
    );
  }

  // Logged in - show profile dropdown
  const user = session.user;
  const userName = user.name || user.email || 'User';
  const userEmail = user.email || '';

  // Get user initials for avatar
  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(word => word[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <div className={styles.profileContainer} ref={dropdownRef}>
      <button
        className={styles.profileButton}
        onClick={() => setIsDropdownOpen(!isDropdownOpen)}
        aria-label="User menu"
        aria-expanded={isDropdownOpen}
      >
        {/* User avatar */}
        <div className={styles.avatar}>
          {user.image ? (
            <img src={user.image} alt={userName} className={styles.avatarImage} />
          ) : (
            <div className={styles.avatarInitials}>
              {getInitials(userName)}
            </div>
          )}
        </div>

        {/* User name (hidden on mobile) */}
        <span className={styles.userName}>{userName}</span>

        {/* Dropdown arrow */}
        <ChevronDown
          size={16}
          className={`${styles.chevron} ${isDropdownOpen ? styles.chevronOpen : ''}`}
        />
      </button>

      {/* Dropdown menu */}
      {isDropdownOpen && (
        <div className={styles.dropdown}>
          <div className={styles.dropdownHeader}>
            <div className={styles.dropdownAvatar}>
              {user.image ? (
                <img src={user.image} alt={userName} className={styles.avatarImage} />
              ) : (
                <div className={styles.avatarInitials}>
                  {getInitials(userName)}
                </div>
              )}
            </div>
            <div className={styles.dropdownUserInfo}>
              <div className={styles.dropdownUserName}>{userName}</div>
              {userEmail && (
                <div className={styles.dropdownUserEmail}>{userEmail}</div>
              )}
            </div>
          </div>

          <div className={styles.dropdownDivider}></div>

          <a href="/profile" className={styles.dropdownItem}>
            <User size={18} />
            <span>Profile</span>
          </a>

          <a href="/settings" className={styles.dropdownItem}>
            <Settings size={18} />
            <span>Settings</span>
          </a>

          <div className={styles.dropdownDivider}></div>

          <button onClick={handleLogout} className={styles.dropdownItem}>
            <LogOut size={18} />
            <span>Logout</span>
          </button>
        </div>
      )}
    </div>
  );
}
