from django.db import migrations, models
from django.db.models.functions import Lower


def normalize_emails_and_create_accounts(apps, schema_editor):
    User = apps.get_model('users', 'User')
    BankAccount = apps.get_model('accounts', 'BankAccount')

    seen_emails = set()

    for user in User.objects.order_by('id'):
        normalized_email = user.email.strip().lower()

        if normalized_email in seen_emails:
            raise ValueError(
                f"Cannot enforce unique emails because {normalized_email!r} "
                "is assigned to multiple users."
            )

        seen_emails.add(normalized_email)

        if user.email != normalized_email:
            user.email = normalized_email
            user.save(update_fields=['email'])

        BankAccount.objects.get_or_create(user_id=user.id)


class Migration(migrations.Migration):

    dependencies = [
        ('accounts', '0003_alter_bankaccount_balance'),
        ('users', '0001_initial'),
    ]

    operations = [
        migrations.RunPython(
            normalize_emails_and_create_accounts,
            migrations.RunPython.noop,
        ),
        migrations.AlterField(
            model_name='user',
            name='email',
            field=models.EmailField(
                max_length=254,
                unique=True,
            ),
        ),
        migrations.AddConstraint(
            model_name='user',
            constraint=models.UniqueConstraint(
                Lower('email'),
                name='users_user_email_ci_unique',
            ),
        ),
    ]
