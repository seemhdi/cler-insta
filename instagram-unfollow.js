// This script will contain the logic for the Instagram unfollow tool.

function addUnfollowButtonAndCheckboxes() {
    const dialogHeader = document.querySelector('div[role="dialog"] h1');
    if (dialogHeader && !document.getElementById('unfollow-selected-btn')) {
        const unfollowButton = document.createElement('button');
        unfollowButton.id = 'unfollow-selected-btn';
        unfollowButton.innerText = 'آنفالوی انتخاب شده‌ها';
        unfollowButton.style.cssText = `
            position: absolute;
            top: 10px;
            right: 50px;
            padding: 7px 15px;
            background-color: #0095f6;
            color: white;
            border: none;
            border-radius: 8px;
            cursor: pointer;
            font-size: 14px;
            font-weight: 600;
            z-index: 9999;
        `;
        dialogHeader.parentElement.appendChild(unfollowButton);
        addUnfollowLogic();
    }

    document.querySelectorAll('div[role="dialog"] ul li').forEach(user => {
        if (!user.querySelector('.unfollow-checkbox')) {
            const checkbox = document.createElement('input');
            checkbox.type = 'checkbox';
            checkbox.className = 'unfollow-checkbox';
            checkbox.style.marginRight = '15px';
            checkbox.style.transform = 'scale(1.5)';
            checkbox.style.cursor = 'pointer';

            const userContentContainer = user.querySelector('div[class*="x9f619"]');
            if (userContentContainer) {
                userContentContainer.prepend(checkbox);
            } else {
                const fallbackContainer = user.querySelector('div > div > div');
                if (fallbackContainer) {
                    fallbackContainer.prepend(checkbox)
                }
            }
        }
    });
}

function addUnfollowLogic() {
    const unfollowButton = document.getElementById('unfollow-selected-btn');
    if (unfollowButton && !unfollowButton.hasClickListener) {
        unfollowButton.hasClickListener = true;
        unfollowButton.addEventListener('click', async () => {
            const checkedUsers = Array.from(document.querySelectorAll('.unfollow-checkbox:checked'));
            if (checkedUsers.length === 0) {
                alert('هیچ کاربری برای آنفالو انتخاب نشده است.');
                return;
            }

            const confirmAction = confirm(`آیا مطمئن هستید که می‌خواهید ${checkedUsers.length} کاربر را آنفالو کنید؟`);
            if (!confirmAction) {
                alert('عملیات لغو شد.');
                return;
            }

            unfollowButton.disabled = true;
            let count = 0;

            for (const checkbox of checkedUsers) {
                try {
                    const userElement = checkbox.closest('li');
                    const followingButton = Array.from(userElement.querySelectorAll('button')).find(btn => btn.innerText === 'Following');

                    if (followingButton) {
                        followingButton.click();
                        await new Promise(resolve => setTimeout(resolve, 1000)); // Wait for confirmation dialog

                        const confirmButtons = document.querySelectorAll('div[role="dialog"] button');
                        const unfollowConfirmButton = Array.from(confirmButtons).find(btn => btn.innerText === 'Unfollow');

                        if (unfollowConfirmButton) {
                            unfollowConfirmButton.click();
                            count++;
                            unfollowButton.innerText = `در حال آنفالو... (${count}/${checkedUsers.length})`;
                            userElement.style.backgroundColor = '#f0f0f0';
                            userElement.style.opacity = '0.5';

                            if (checkedUsers.length > count) {
                                await new Promise(resolve => setTimeout(resolve, 10000)); // 10 second delay
                            }
                        } else {
                           console.error('دکمه تایید آنفالو پیدا نشد. بستن پنجره...');
                           // A crude way to close the confirmation dialog if the button isn't found
                           document.body.click();
                        }
                    }
                } catch (error) {
                    console.error('خطایی در هنگام آنفالو کردن رخ داد:', error);
                }
            }

            alert(`عملیات با موفقیت انجام شد. ${count} کاربر آنفالو شدند.`);
            unfollowButton.disabled = false;
            unfollowButton.innerText = 'آنفالوی انتخاب شده‌ها';
        });
    }
}

const observer = new MutationObserver((mutations) => {
    // Only run if new nodes are added, to avoid running too often
    for (let mutation of mutations) {
        if (mutation.addedNodes.length) {
            addUnfollowButtonAndCheckboxes();
            break;
        }
    }
});

observer.observe(document.body, {
    childList: true,
    subtree: true
});
