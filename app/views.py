from django.contrib import messages
from django.contrib.auth import login, logout
from django.contrib.auth.decorators import login_required
from django.db.models import Count, Q
from django.shortcuts import get_object_or_404, redirect, render
from django.views.decorators.http import require_http_methods

from .forms import LoginForm, RegisterForm
from .models import Lesson, Profile, Subject, UserProgress


def _safe_redirect_target(next_url):
    return bool(next_url) and next_url.startswith("/") and not next_url.startswith("//")


def login_view(request):
    if request.user.is_authenticated:
        return redirect("home")

    if request.method == "POST":
        form = LoginForm(request, data=request.POST)
        remember = request.POST.get("remember_me")
        if form.is_valid():
            user = form.get_user()
            if remember:
                request.session.set_expiry(60 * 60 * 24 * 14)
            else:
                request.session.set_expiry(0)
            login(request, user)
            next_url = request.GET.get("next") or request.POST.get("next")
            if _safe_redirect_target(next_url):
                return redirect(next_url)
            return redirect("home")
        messages.error(request, "بيانات الدخول غير صحيحة. تحقق من اسم المستخدم وكلمة المرور.")
    else:
        form = LoginForm()

    next_param = request.POST.get("next") or request.GET.get("next", "")

    return render(
        request,
        "login.html",
        {"form": form, "next": next_param},
    )


@require_http_methods(["POST"])
def logout_view(request):
    logout(request)
    return redirect("login")


def register(request):
    if request.user.is_authenticated:
        return redirect("home")

    if request.method == "POST":
        form = RegisterForm(request.POST)
        if form.is_valid():
            user = form.save()
            login(request, user)
            messages.success(request, "تم إنشاء الحساب بنجاح.")
            return redirect("home")
    else:
        form = RegisterForm()

    return render(request, "register.html", {"form": form})


def home(request):
    return render(request, "home.html")


@login_required
def subjects_list(request):
    subjects = Subject.objects.all()
    if request.user.is_authenticated:
        for subject in subjects:
            subject.progress = subject.get_user_progress(request.user)

    return render(request, "subjects.html", {"subjects": subjects})


@login_required
def lessons_list(request, subject_id):
    subject = get_object_or_404(Subject, id=subject_id)
    progress = subject.get_user_progress(request.user)

    completed_for_subject = UserProgress.objects.filter(
        user=request.user,
        lesson__subject=subject,
        is_completed=True,
    ).count()
    total_lessons = subject.lessons.count()

    subject.progress_percentage = progress
    subject.completed_lessons = completed_for_subject
    subject.total_lessons = total_lessons

    completed_ids = set(
        UserProgress.objects.filter(
            user=request.user,
            lesson__subject=subject,
            is_completed=True,
        ).values_list("lesson_id", flat=True)
    )

    lessons = subject.lessons.annotate(
        video_count=Count("resources", filter=Q(resources__resource_type="YOUTUBE")),
        pdf_count=Count("resources", filter=Q(resources__resource_type="PDF")),
    )
    for lesson in lessons:
        lesson.is_completed = lesson.id in completed_ids

    return render(
        request,
        "lessons.html",
        {
            "progress": progress,
            "lessons": lessons,
            "subject": subject,
        },
    )


@login_required
def lesson_detail(request, lesson_id):
    lesson = get_object_or_404(Lesson, id=lesson_id)
    resources = lesson.resources.all()
    youtube_links = lesson.resources.filter(resource_type="YOUTUBE")
    notes = lesson.resources.filter(resource_type="NOTE")

    subject = lesson.subject
    progress, _created = UserProgress.objects.get_or_create(
        user=request.user,
        lesson=lesson,
    )
    lesson.is_completed = progress.is_completed

    if request.method == "POST":
        progress.is_completed = not progress.is_completed
        progress.save()
        lesson.is_completed = progress.is_completed
        return redirect("lesson_detail", lesson_id=lesson.id)

    next_lesson = (
        Lesson.objects.filter(subject=lesson.subject, order__gt=lesson.order)
        .order_by("order")
        .first()
    )
    prev_lesson = (
        Lesson.objects.filter(subject=lesson.subject, order__lt=lesson.order)
        .order_by("-order")
        .first()
    )

    pdf_files = []
    for r in lesson.resources.filter(resource_type="PDF"):
        if r.file:
            pdf_files.append({"title": r.title, "file_url": r.file.url})

    return render(
        request,
        "lesson_detail.html",
        {
            "subject": subject,
            "resources": resources,
            "lesson": lesson,
            "youtube_links": youtube_links,
            "progress": progress,
            "next_lesson": next_lesson,
            "prev_lesson": prev_lesson,
            "previous_lesson": prev_lesson,
            "notes": notes,
            "pdf_files": pdf_files,
        },
    )


@login_required
def profile(request):
    user = request.user
    profile_obj, _ = Profile.objects.get_or_create(user=user)

    total_lessons = Lesson.objects.count()
    completed_count = UserProgress.objects.filter(
        user=user,
        is_completed=True,
    ).count()
    overall_progress = (
        int((completed_count / total_lessons) * 100) if total_lessons else 0
    )

    subjects = Subject.objects.annotate(total_count=Count("lessons"))
    subjects_progress = []
    for subj in subjects:
        total = subj.total_count or 0
        done = UserProgress.objects.filter(
            user=user,
            lesson__subject=subj,
            is_completed=True,
        ).count()
        pct = int((done / total) * 100) if total else 0
        subjects_progress.append(
            {
                "id": subj.id,
                "name": subj.name,
                "completed_count": done,
                "total_count": total,
                "progress_percentage": pct,
            }
        )

    recent = (
        UserProgress.objects.filter(user=user, is_completed=True)
        .select_related("lesson", "lesson__subject")
        .order_by("-updated_at")[:10]
    )
    recent_activities = [
        {
            "lesson_title": p.lesson.title,
            "subject_name": p.lesson.subject.name,
            "completed_at": p.updated_at,
        }
        for p in recent
    ]

    profile_stats = {
        "total_subjects": Subject.objects.count(),
        "completed_lessons_count": completed_count,
        "remaining_lessons_count": max(0, total_lessons - completed_count),
        "overall_progress": overall_progress,
        "total_lessons": total_lessons,
    }

    return render(
        request,
        "profile.html",
        {
            "user": user,
            "profile": profile_obj,
            "profile_stats": profile_stats,
            "subjects_progress": subjects_progress,
            "recent_activities": recent_activities,
        },
    )
