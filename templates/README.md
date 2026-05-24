# Manhag Platform - Frontend Files

## 📁 Files Included

1. **base.html** - Base template with navigation and footer
2. **home.html** - Landing page with hero section and features
3. **subjects.html** - Grid layout of subject cards
4. **lessons.html** - List of lessons for a subject
5. **lesson_detail.html** - Detailed lesson page with resources
6. **login.html** - Authentication page
7. **styles.css** - Complete stylesheet (mobile-first, responsive)
8. **main.js** - JavaScript for UI interactions

## 🚀 Django Integration Guide

### 1. File Structure Setup

Place the files in your Django project:

```
your_project/
├── templates/
│   ├── base.html
│   ├── home.html
│   ├── subjects.html
│   ├── lessons.html
│   ├── lesson_detail.html
│   └── login.html
├── static/
│   ├── css/
│   │   └── styles.css
│   └── js/
│       └── main.js
```

### 2. Update base.html

In the `<head>` section, change:

```html
<link rel="stylesheet" href="styles.css">
```

To:

```html
{% load static %}
<link rel="stylesheet" href="{% static 'css/styles.css' %}">
```

And at the bottom, change:

```html
<script src="main.js"></script>
```

To:

```html
<script src="{% static 'js/main.js' %}"></script>
```

### 3. Configure Static Files in settings.py

```python
STATIC_URL = '/static/'
STATICFILES_DIRS = [
    os.path.join(BASE_DIR, 'static'),
]
STATIC_ROOT = os.path.join(BASE_DIR, 'staticfiles')
```

### 4. Template Context Variables

The templates expect these variables from your Django views:

#### subjects.html
```python
context = {
    'subjects': [
        {
            'id': 1,
            'title': 'الرياضيات',
            'description': 'دروس الرياضيات للمرحلة الثانوية',
            'lesson_count': 20,
            'progress_percentage': 45,
        },
        # ... more subjects
    ]
}
```

#### lessons.html
```python
context = {
    'subject': {
        'id': 1,
        'title': 'الرياضيات',
        'description': 'دروس الرياضيات للمرحلة الثانوية',
        'progress_percentage': 45,
        'completed_lessons': 9,
        'total_lessons': 20,
    },
    'lessons': [
        {
            'id': 1,
            'title': 'المعادلات الخطية',
            'description': 'مقدمة إلى المعادلات الخطية',
            'is_completed': True,
            'book': 'كتاب الرياضيات - الفصل 3',
            'video_count': 2,
            'pdf_count': 1,
        },
        # ... more lessons
    ]
}
```

#### lesson_detail.html
```python
context = {
    'subject': {
        'id': 1,
        'title': 'الرياضيات',
        'progress_percentage': 45,
    },
    'lesson': {
        'id': 1,
        'title': 'المعادلات الخطية',
        'description': 'شرح شامل للمعادلات الخطية',
        'is_completed': False,
        'learning_goals': '<ul><li>فهم المعادلات</li><li>حل المسائل</li></ul>',
        'book': 'كتاب الرياضيات - الفصل 3، الصفحات 45-60',
        'youtube_links': [
            {
                'url': 'https://youtube.com/watch?v=...',
                'title': 'شرح المعادلات الخطية - الجزء 1',
                'description': 'مقدمة عامة',
            },
        ],
        'pdf_files': [
            {
                'file_url': '/media/pdfs/lesson1.pdf',
                'title': 'ملخص الدرس',
            },
        ],
        'notes': '<p>نقاط مهمة للتذكر...</p>',
    },
    'previous_lesson': {
        'id': 0,  # or None
        'title': 'الدرس السابق',
    },
    'next_lesson': {
        'id': 2,
        'title': 'الدرس التالي',
    },
}
```

### 5. URL Configuration (urls.py)

Example URL patterns:

```python
from django.urls import path
from . import views

urlpatterns = [
    path('', views.home, name='home'),
    path('subjects/', views.subjects_list, name='subjects'),
    path('subjects/<int:subject_id>/', views.lessons_list, name='lessons'),
    path('lessons/<int:lesson_id>/', views.lesson_detail, name='lesson_detail'),
    path('lessons/<int:lesson_id>/toggle-completion/', views.toggle_completion, name='toggle_completion'),
    path('login/', views.login_view, name='login'),
    path('logout/', views.logout_view, name='logout'),
]
```

### 6. Example View for Toggle Completion

```python
from django.shortcuts import redirect, get_object_or_404
from django.contrib.auth.decorators import login_required
from .models import Lesson, UserLessonProgress

@login_required
def toggle_completion(request, lesson_id):
    if request.method == 'POST':
        lesson = get_object_or_404(Lesson, id=lesson_id)
        progress, created = UserLessonProgress.objects.get_or_create(
            user=request.user,
            lesson=lesson
        )
        
        # Toggle completion
        progress.is_completed = not progress.is_completed
        progress.save()
        
        return redirect('lesson_detail', lesson_id=lesson_id)
    
    return redirect('subjects')
```

### 7. Model Example

```python
from django.db import models
from django.contrib.auth.models import User

class Subject(models.Model):
    title = models.CharField(max_length=200)
    description = models.TextField()
    
    def get_progress_percentage(self, user):
        total_lessons = self.lesson_set.count()
        if total_lessons == 0:
            return 0
        completed = UserLessonProgress.objects.filter(
            user=user,
            lesson__subject=self,
            is_completed=True
        ).count()
        return int((completed / total_lessons) * 100)

class Lesson(models.Model):
    subject = models.ForeignKey(Subject, on_delete=models.CASCADE)
    title = models.CharField(max_length=200)
    description = models.TextField()
    learning_goals = models.TextField(blank=True)
    book = models.TextField(blank=True)
    notes = models.TextField(blank=True)
    order = models.IntegerField(default=0)
    
    class Meta:
        ordering = ['order']

class Resource(models.Model):
    RESOURCE_TYPES = [
        ('youtube', 'YouTube Video'),
        ('pdf', 'PDF File'),
    ]
    
    lesson = models.ForeignKey(Lesson, on_delete=models.CASCADE)
    resource_type = models.CharField(max_length=20, choices=RESOURCE_TYPES)
    title = models.CharField(max_length=200)
    url = models.URLField(blank=True)
    file = models.FileField(upload_to='resources/', blank=True)

class UserLessonProgress(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE)
    lesson = models.ForeignKey(Lesson, on_delete=models.CASCADE)
    is_completed = models.BooleanField(default=False)
    completed_at = models.DateTimeField(null=True, blank=True)
    
    class Meta:
        unique_together = ['user', 'lesson']
```

## 🎨 Design Features

- **Mobile-First**: Fully responsive design
- **RTL Support**: Built for Arabic (right-to-left) language
- **Soft Colors**: Student-friendly color palette
- **No Sidebar**: Clean, modern layout with top navigation only
- **Accessible**: Keyboard navigation, focus states, semantic HTML
- **Performance**: Minimal JavaScript, no framework dependencies

## 🔧 Customization

### Colors
Edit CSS variables in `styles.css`:

```css
:root {
    --primary-color: #4A90E2;  /* Change this */
    --secondary-color: #50C878;
    /* ... etc */
}
```

### Fonts
Add Google Fonts in `base.html`:

```html
<link href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700&display=swap" rel="stylesheet">
```

## 📱 Browser Support

- Chrome/Edge (latest)
- Firefox (latest)
- Safari (latest)
- Mobile browsers (iOS Safari, Chrome Mobile)

## ⚡ Performance Tips

1. Run `python manage.py collectstatic` before deployment
2. Enable gzip compression on your server
3. Use Django's caching for repeated queries
4. Consider using a CDN for static files in production

## 🐛 Troubleshooting

**CSS not loading?**
- Run `python manage.py collectstatic`
- Check `STATIC_URL` in settings.py
- Make sure `{% load static %}` is at the top of templates

**Forms not submitting?**
- Add `{% csrf_token %}` in all forms
- Check URL patterns in urls.py

**Arabic text not displaying correctly?**
- Add `lang="ar" dir="rtl"` to `<html>` tag
- Ensure proper UTF-8 encoding

## 📞 Support

For questions about Django integration, refer to:
- Django Documentation: https://docs.djangoproject.com/
- Django Template Language: https://docs.djangoproject.com/en/stable/ref/templates/

---

**Built for Manhag Platform - Sudan High School Students** 🇸🇩
