from django.db import models
from django.contrib.auth.models import User
import re
# Create your models here.

class Subject(models.Model):

    LEVEL_CHOICES = [(1, "First Year"), (2, "Second Year"), (3, "Third Year")]
    STREAM_CHOICES = [('GEN', 'General'), ('SCI', 'Scientific'), ('LIT', 'Literary')]

    name = models.CharField(max_length=50)
    description = models.TextField(max_length=300, blank=True, null=True)
    book = models.FileField(upload_to="subjects_book/", max_length=100, blank=True, null=True)
    stream = models.CharField(choices=STREAM_CHOICES, default='GEN', blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)
    level = models.IntegerField(choices=LEVEL_CHOICES, default=3, blank=True, null=True)
    cover_image = models.ImageField(upload_to="images/", height_field=None, width_field=None, max_length=None)

    # Logic to calculate progress for a specific user
    def get_user_progress(self, user):
        total_lessons = self.lessons.count()
        if total_lessons == 0 :
            return 0 
        completed_lessons = UserProgress.objects.filter(
            user=user, 
            lesson__subject=self, 
            is_completed=True
        ).count()
        return int((completed_lessons / total_lessons) * 100)
    
    def __str__(self):
        return self.name

class Lesson(models.Model):
    subject = models.ForeignKey(Subject, on_delete=models.CASCADE, related_name="lessons")
    title = models.CharField(max_length=200)
    description = models.TextField(blank=True)
    learning_goals = models.TextField(blank=True)
    book = models.FileField(upload_to="lesson_books/", max_length=100, blank=True, null=True)
    order = models.PositiveIntegerField(default=0)  # To order lessons correctly
    created_by = models.ForeignKey(User, on_delete=models.CASCADE, null=True, blank=True)

    class Meta:
        ordering = ['order']

    def __str__(self):
        return f"{self.subject.name} - {self.title}" 

class Resource(models.Model):

    RESOURCE_TYPES = [
        ('BOOK', 'Book'),
        ('YOUTUBE', 'YouTube'),
        ('PDF', 'PDF'),
        ('NOTE', 'Note'),
    ]

    lesson = models.ForeignKey(Lesson, on_delete=models.CASCADE, related_name="resources")
    title = models.CharField(max_length=100)
    content = models.TextField(max_length=500, blank=True, null=True)
    file = models.FileField(upload_to="lesson_resources/", blank=True, null=True)
    link = models.URLField(blank=True, null=True)
    resource_type = models.CharField(max_length=10, choices=RESOURCE_TYPES, default="NOTE")
    created_by = models.ForeignKey(User, on_delete=models.CASCADE, null=True, blank=True)

    @property
    def youtube_id(self):
        if not self.link: 
            return None
        
        pattern = r'(?:https?:\/\/)?(?:www\.)?(?:youtube\.com\/(?:[^\/\n\s]+\/\S+\/|(?:v|e(?:mbed)?)\/|\S*?[?&]v=)|youtu\.be\/)([a-zA-Z0-9_-]{11})'
        match = re.search(pattern, self.link)
        return match.group(1) if match else None
    
    def __str__(self):
        return f"Resource for {self.lesson.title}"

class UserProgress(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE)
    lesson = models.ForeignKey(Lesson, on_delete=models.CASCADE)
    is_completed = models.BooleanField(default=False)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        unique_together = ('user', 'lesson')

    def __str__(self):
        return f"{self.user.username} - {self.lesson.title}"


class Profile(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name="profile")
    academic_year = models.CharField(max_length=50, blank=True)
    stream = models.CharField(
        max_length=3,
        choices=Subject.STREAM_CHOICES,
        blank=True,
    )

    def __str__(self):
        return f"Profile({self.user_id})"
