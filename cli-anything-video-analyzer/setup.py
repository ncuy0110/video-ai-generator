from setuptools import setup, find_packages

setup(
    name='cli-anything-video-analyzer',
    version='2.0.0',
    description='Video analyzer using Gemini Web App with browser automation',
    author='Your Name',
    packages=find_packages(),
    py_modules=['video_analyzer'],
    install_requires=[
        'click>=8.0',
        'playwright>=1.40.0',
    ],
    entry_points={
        'console_scripts': [
            'cli-anything-video-analyzer=video_analyzer:cli',
        ],
    },
    python_requires='>=3.8',
)
