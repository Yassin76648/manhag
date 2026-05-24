from django.contrib import admin

from .models import Lesson, Profile, Resource, Subject, UserProgress


class LessonInline(admin.TabularInline):
    model = Lesson
    extra = 0
    show_change_link = True


class ResourceInline(admin.TabularInline):
    model = Resource
    extra = 0


@admin.register(Subject)
class SubjectAdmin(admin.ModelAdmin):
    list_display = ("name", "stream", "level", "created_at")
    list_filter = ("stream", "level", "created_at")
    search_fields = ("name", "description")
    inlines = [LessonInline]


@admin.register(Lesson)
class LessonAdmin(admin.ModelAdmin):
    list_display = ("title", "subject", "order", "created_by")
    list_filter = ("subject", "subject__stream")
    search_fields = ("title", "description")
    raw_id_fields = ("created_by",)
    inlines = [ResourceInline]


@admin.register(Resource)
class ResourceAdmin(admin.ModelAdmin):
    list_display = ("title", "lesson", "resource_type", "created_by")
    list_filter = ("resource_type", "lesson__subject")
    search_fields = ("title", "content")
    raw_id_fields = ("created_by",)


@admin.register(UserProgress)
class UserProgressAdmin(admin.ModelAdmin):
    list_display = ("user", "lesson", "is_completed", "updated_at")
    list_filter = ("is_completed", "updated_at")
    search_fields = ("user__username", "lesson__title")
    readonly_fields = ("updated_at",)
    raw_id_fields = ("user", "lesson")


@admin.register(Profile)
class ProfileAdmin(admin.ModelAdmin):
    list_display = ("user", "academic_year", "stream")
    list_filter = ("stream",)
    search_fields = ("user__username", "user__email", "academic_year")
    raw_id_fields = ("user",)

